export interface CepAddress {
  street: string;
  neighborhood: string;
  city: string;
  state: string;
}

const CEP_LOOKUP_TIMEOUT = 6000;

export async function lookupCep(cep: string): Promise<CepAddress | null> {
  const digits = cep.replace(/\D/g, '');

  if (digits.length !== 8) {
    return null;
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), CEP_LOOKUP_TIMEOUT);

  try {
    const response = await fetch(`https://viacep.com.br/ws/${digits}/json/`, {
      signal: controller.signal,
    });

    if (!response.ok) {
      return null;
    }

    const data = await response.json();

    if (data.erro) {
      return null;
    }

    return {
      street: data.logradouro || '',
      neighborhood: data.bairro || '',
      city: data.localidade || '',
      state: data.uf || '',
    };
  } catch (error) {
    console.error('Error looking up the ZIP code:', error);
    return null;
  } finally {
    clearTimeout(timeout);
  }
}
