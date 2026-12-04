import { PersonData } from '../types/contractTypes';

type Gender = PersonData['gender'];

export function g(gender: Gender, male: string, female: string, neutral: string): string {
  if (gender === 'male') return male;
  if (gender === 'female') return female;
  return neutral;
}

const LANDLORD_RULES: Array<[string, string, string]> = [
  ['O(A) LOCADOR(A)', 'O LOCADOR', 'A LOCADORA'],
  ['o(a) LOCADOR(A)', 'o LOCADOR', 'a LOCADORA'],
  ['do(a) LOCADOR(A)', 'do LOCADOR', 'da LOCADORA'],
  ['pelo(a) LOCADOR(A)', 'pelo LOCADOR', 'pela LOCADORA'],
  ['Ao(À) LOCADOR(A)', 'Ao LOCADOR', 'À LOCADORA'],
  ['responsabilizado(a)', 'responsabilizado', 'responsabilizada'],
];

const TENANT_RULES: Array<[string, string, string]> = [
  ['O(A) LOCATÁRIO(A)', 'O LOCATÁRIO', 'A LOCATÁRIA'],
  ['o(a) LOCATÁRIO(A)', 'o LOCATÁRIO', 'a LOCATÁRIA'],
  ['do(a) LOCATÁRIO(A)', 'do LOCATÁRIO', 'da LOCATÁRIA'],
  ['ao(à) LOCATÁRIO(A)', 'ao LOCATÁRIO', 'à LOCATÁRIA'],
  ['do(a) locatário(a)', 'do locatário', 'da locatária'],
  ['este(a) obrigado(a)', 'este obrigado', 'esta obrigada'],
  ['este(a)', 'este', 'esta'],
];

const GUARANTOR_RULES: Array<[string, string, string]> = [
  ['O(A) FIADOR(A)', 'O FIADOR', 'A FIADORA'],
  ['devedor(a) solidário(a)', 'devedor solidário', 'devedora solidária'],
  ['qualificado(a)', 'qualificado', 'qualificada'],
];

function applyRules(
  text: string,
  rules: Array<[string, string, string]>,
  gender: Gender
): string {
  if (!gender) return text;
  let result = text;
  rules.forEach(([pattern, male, female]) => {
    result = result.split(pattern).join(gender === 'male' ? male : female);
  });
  return result;
}

export function applyGenderToContract(
  text: string,
  people: { landlord?: PersonData; tenant?: PersonData; guarantor?: PersonData }
): string {
  if (!people.landlord?.gender && !people.tenant?.gender && !people.guarantor?.gender) {
    return text;
  }

  let result = text;
  result = applyRules(result, TENANT_RULES, people.tenant?.gender);
  result = applyRules(result, GUARANTOR_RULES, people.guarantor?.gender);
  result = applyRules(result, LANDLORD_RULES, people.landlord?.gender);
  return result;
}
