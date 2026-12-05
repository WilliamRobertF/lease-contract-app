const STREET_TYPES = [
  'rua',
  'avenida',
  'av',
  'travessa',
  'alameda',
  'praça',
  'praca',
  'pca',
  'estrada',
  'rodovia',
  'largo',
  'beco',
  'viela',
  'via',
  'caminho',
  'passagem',
  'ladeira',
  'escadaria',
];

export function ensureStreetType(street?: string): string {
  const trimmed = (street || '').trim().replace(/\s+/g, ' ');

  if (!trimmed) {
    return '';
  }

  const firstWord = trimmed.split(' ')[0].toLowerCase().replace(/\.$/, '');

  if (STREET_TYPES.includes(firstWord)) {
    const [type, ...rest] = trimmed.split(' ');
    const capitalizedType = type.charAt(0).toUpperCase() + type.slice(1);

    return [capitalizedType, ...rest].join(' ');
  }

  return `Rua ${trimmed}`;
}
