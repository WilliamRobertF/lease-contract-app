import React, { createContext, useState, useContext, useEffect, ReactNode } from 'react';
import { getHasSeenTour, setHasSeenTour } from '../utils/storageManager';

interface TourContextType {
  hasSeenTour: boolean;
  isLoading: boolean;
  tourRequested: boolean;
  requestTour: () => void;
  clearTourRequest: () => void;
  completeTour: () => Promise<void>;
}

const TourContext = createContext<TourContextType | undefined>(undefined);

export const TourProvider = ({ children }: { children: ReactNode }) => {
  const [hasSeenTour, setHasSeenTourState] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [tourRequested, setTourRequested] = useState(false);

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

  const requestTour = () => setTourRequested(true);

  const clearTourRequest = () => setTourRequested(false);

  const completeTour = async () => {
    try {
      await setHasSeenTour();
      setHasSeenTourState(true);
    } catch (error) {
      console.error('Error completing tour:', error);
    }
  };

  return (
    <TourContext.Provider
      value={{ hasSeenTour, isLoading, tourRequested, requestTour, clearTourRequest, completeTour }}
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
