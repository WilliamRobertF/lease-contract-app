import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  ReactNode,
} from 'react';
import { View } from 'react-native';
import { useIsFocused } from '@react-navigation/native';
import { getHasSeenTour, setHasSeenTour } from '../utils/storageManager';
import { navigateToStackScreen } from '../navigation/navigationRef';

export interface TourRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface TourStep {
  key: string;
  screen: string;
  titleKey: string;
  textKey: string;
}

export const TOUR_STEPS: TourStep[] = [
  {
    key: 'home.newContract',
    screen: 'HomeScreen',
    titleKey: 'tourStepIntroTitle',
    textKey: 'tourStepIntroText',
  },
  {
    key: 'landlord.add',
    screen: 'LandlordProfiles',
    titleKey: 'tourStepLandlordTitle',
    textKey: 'tourStepLandlordText',
  },
  {
    key: 'property.add',
    screen: 'PropertyProfiles',
    titleKey: 'tourStepPropertyTitle',
    textKey: 'tourStepPropertyText',
  },
  {
    key: 'clauses.header',
    screen: 'Clauses',
    titleKey: 'tourStepClausesTitle',
    textKey: 'tourStepClausesText',
  },
  {
    key: 'contract.content',
    screen: 'ContractGeneration',
    titleKey: 'tourStepContractTitle',
    textKey: 'tourStepContractText',
  },
  {
    key: 'home.generated',
    screen: 'HomeScreen',
    titleKey: 'tourStepContractsTitle',
    textKey: 'tourStepContractsText',
  },
];

interface TourContextType {
  hasSeenTour: boolean;
  isLoading: boolean;
  isActive: boolean;
  isTransitioning: boolean;
  stepIndex: number;
  steps: TourStep[];
  currentStep: TourStep | null;
  targets: Record<string, TourRect | null>;
  registerTarget: (key: string, rect: TourRect | null) => void;
  startTour: () => void;
  nextStep: () => void;
  previousStep: () => void;
  finishTour: () => Promise<void>;
  openAbout: () => Promise<void>;
}

const TourContext = createContext<TourContextType | undefined>(undefined);

export const TourProvider = ({ children }: { children: ReactNode }) => {
  const [hasSeenTour, setHasSeenTourState] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isActive, setIsActive] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [stepIndex, setStepIndex] = useState(0);
  const [targets, setTargets] = useState<Record<string, TourRect | null>>({});
  const transitionTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (transitionTimer.current) {
        clearTimeout(transitionTimer.current);
      }
    },
    []
  );

  useEffect(() => {
    let isMounted = true;

    getHasSeenTour()
      .then((seen) => {
        if (isMounted) setHasSeenTourState(seen);
      })
      .catch((error) => {
        console.error('Error loading tour status:', error);
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const registerTarget = useCallback((key: string, rect: TourRect | null) => {
    setTargets((current) => {
      const previous = current[key];

      if (!rect) {
        return previous ? { ...current, [key]: null } : current;
      }

      if (
        previous &&
        previous.x === rect.x &&
        previous.y === rect.y &&
        previous.width === rect.width &&
        previous.height === rect.height
      ) {
        return current;
      }

      return { ...current, [key]: rect };
    });
  }, []);

  const goToStep = useCallback((index: number) => {
    setStepIndex(index);
    setIsTransitioning(true);
    navigateToStackScreen(TOUR_STEPS[index].screen);

    if (transitionTimer.current) {
      clearTimeout(transitionTimer.current);
    }

    transitionTimer.current = setTimeout(() => setIsTransitioning(false), 900);
  }, []);

  const startTour = useCallback(() => {
    setTargets({});
    setIsActive(true);
    goToStep(0);
  }, [goToStep]);

  const nextStep = useCallback(() => {
    if (stepIndex >= TOUR_STEPS.length - 1) {
      return;
    }

    goToStep(stepIndex + 1);
  }, [stepIndex, goToStep]);

  const previousStep = useCallback(() => {
    if (stepIndex === 0) {
      return;
    }

    goToStep(stepIndex - 1);
  }, [stepIndex, goToStep]);

  const finishTour = useCallback(async () => {
    if (transitionTimer.current) {
      clearTimeout(transitionTimer.current);
    }

    setIsActive(false);
    setIsTransitioning(false);
    navigateToStackScreen('HomeScreen');

    try {
      await setHasSeenTour();
      setHasSeenTourState(true);
    } catch (error) {
      console.error('Error completing tour:', error);
    }
  }, []);

  const openAbout = useCallback(async () => {
    await finishTour();
    navigateToStackScreen('About');
  }, [finishTour]);

  const currentStep = isActive ? TOUR_STEPS[stepIndex] ?? null : null;

  return (
    <TourContext.Provider
      value={{
        hasSeenTour,
        isLoading,
        isActive,
        isTransitioning,
        stepIndex,
        steps: TOUR_STEPS,
        currentStep,
        targets,
        registerTarget,
        startTour,
        nextStep,
        previousStep,
        finishTour,
        openAbout,
      }}
    >
      {children}
    </TourContext.Provider>
  );
};

export const useTour = () => {
  const context = useContext(TourContext);
  if (context === undefined) {
    throw new Error('useTour must be used within a TourProvider');
  }
  return context;
};

export function useTourTarget(key: string) {
  const { isActive, currentStep, registerTarget } = useTour();
  const isFocused = useIsFocused();
  const ref = useRef<React.ComponentRef<typeof View>>(null);

  const measure = useCallback(() => {
    ref.current?.measureInWindow((x, y, width, height) => {
      registerTarget(key, width > 0 && height > 0 ? { x, y, width, height } : null);
    });
  }, [key, registerTarget]);

  const isTargeted = isActive && isFocused && currentStep?.key === key;

  useEffect(() => {
    if (!isTargeted) {
      return;
    }

    const firstMeasure = setTimeout(measure, 300);
    const secondMeasure = setTimeout(measure, 600);
    const thirdMeasure = setTimeout(measure, 850);

    return () => {
      clearTimeout(firstMeasure);
      clearTimeout(secondMeasure);
      clearTimeout(thirdMeasure);
    };
  }, [isTargeted, measure]);

  return { ref, onLayout: measure };
}
