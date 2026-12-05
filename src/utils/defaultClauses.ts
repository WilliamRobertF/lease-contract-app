import { Clause } from '../types/contractTypes';

export const DEFAULT_CLAUSES: Clause[] = [
  {
    id: 'clause-1',
    title: 'Objeto da Locação',
    content: `O objeto da presente locação é de um(a) ${"{PROPERTY}"}, localizado(a) ${"{STREET_WITH_PREPOSITION}"} nº ${"{NUMBER}"}, ${"{CITY}"}, CEP: ${"{ZIPCODE}"}, Bairro ${"{NEIGHBORHOOD}"}.`,
  },
  {
    id: 'clause-2',
    title: 'Prazo da Locação',
    content: `O prazo da locação inicia-se em ${"{START_DATE}"} e termina em ${"{END_DATE}"}, independentemente de aviso, notificação ou interpelação judicial ou mesmo extrajudicial.`,
  },
  {
    id: 'clause-3',
    title: 'Pagamento do Aluguel',
    content: `O aluguel mensal deverá ser pago até o dia ${"{DUE_DAY}"} do mês subseqüente ao vencido, no local indicado pelo(a) LOCADOR(A). O valor correspondente é de R$ ${"{RENT}"} mensais, reajustados anualmente, de conformidade com a variação do IGP-M apurada no ano anterior.`,
  },
  {
    id: 'clause-4',
    title: 'Multa e Juros Moratórios',
    content: `Em caso de mora no pagamento do aluguel, aplicar-se-á uma multa de 2% (dois por cento) sobre o valor devido e juros mensais de 1% (um por cento) do montante devido. Ficará por conta do(a) locatário(a) todos os débitos de água e luz.`,
  },
  {
    id: 'clause-5',
    title: 'Renúncia de Direitos',
    content: `Fica convencionado ainda pelos contratantes que o pagamento da multa não significa a renúncia de qualquer direito ou aceitação da emenda judicial da mora, em caso de qualquer procedimento judicial contra o(a) LOCATÁRIO(A).`,
  },
  {
    id: 'clause-6',
    title: 'Conservação do Imóvel',
    content: `As obras e despesas com a conservação, limpeza e asseio do imóvel correrão por conta, risco e ônus do(a) LOCATÁRIO(A), ficando este(a) obrigado(a) a devolver o imóvel em perfeitas condições de limpeza, asseio, conservação e pintura, quando finda ou rescindida esta avença. O(A) LOCATÁRIO(A) não poderá realizar obras de vulto e nem modificar a estrutura do imóvel ora locado, sem prévia autorização por escrito do(a) LOCADOR(A).`,
  },
  {
    id: 'clause-7',
    title: 'Recebimento do Imóvel',
    content: `O(A) LOCATÁRIO(A) declara receber o imóvel em perfeito estado de conservação e limpeza, com pintura nova, fechaduras, vidros, parte elétrica e hidráulica e tudo mais em perfeito funcionamento e todas as contas de água e luz pagas.`,
  },
  {
    id: 'clause-8',
    title: 'Destinação do Imóvel',
    content: `O(A) LOCATÁRIO(A) declara, que o imóvel ora locado, destina-se única e exclusivamente para o seu uso residencial.`,
  },
  {
    id: 'clause-9',
    title: 'Proibição de Sublocação',
    content: `O(A) LOCATÁRIO(A) não poderá sublocar, transferir ou ceder o imóvel, sendo nulo de pleno direito qualquer ato praticado com este fim sem o consentimento prévio e por escrito do(a) LOCADOR(A).`,
  },
  {
    id: 'clause-10',
    title: 'Sinistro do Imóvel',
    content: `Em caso de sinistro parcial ou total do imóvel locado, que o torne inabitável, o presente contrato ficará rescindido, de pleno direito, independentemente de aviso ou interpelação judicial ou extrajudicial.`,
  },
  {
    id: 'clause-11',
    title: 'Desapropriação',
    content: `Em caso de desapropriação total ou parcial do imóvel locado, ficará rescindido de pleno direito o presente contrato de locação, independente de quaisquer indenizações de ambas as partes ou contratantes.`,
  },
  {
    id: 'clause-12',
    title: 'Preferência na Venda',
    content: `No caso de alienação do imóvel, obriga-se o(a) LOCADOR(A) a dar preferência ao(à) LOCATÁRIO(A), e se este(a) não se utilizar dessa prerrogativa, o(a) LOCADOR(A) deverá constar do respectivo contrato de compra e venda a existência do presente contrato.`,
  },
  {
    id: 'clause-13',
    title: 'Vistoria',
    content: `Ao(À) LOCADOR(A) é facultado, por si ou seus procuradores, vistoriar o imóvel, sempre que achar conveniente, para certeza do cumprimento das obrigações assumidas neste contrato.`,
  },
  {
    id: 'clause-14',
    title: 'Multas e Intimações',
    content: `Cabe ao(à) LOCATÁRIO(A), o cumprimento, dentro dos prazos legais, de quaisquer multas ou intimações por infrações das leis, portarias ou regulamentos vigentes, originários de quaisquer repartições ou entidades.`,
  },
  {
    id: 'clause-15',
    title: 'Infrações Contratuais',
    content: `A infração de qualquer das cláusulas do presente contrato, sujeita o(a) infrator(a) à multa equivalente a 01 (um) mês de aluguel, tomando-se por base, o último aluguel vencido, cobrável ou não por ação executiva.`,
  },
  {
    id: 'clause-16',
    title: 'Responsabilidade por Fenômenos Naturais',
    content: `O(A) LOCADOR(A) não será responsabilizado(a) por danos ao imóvel ou aos pertences do(a) LOCATÁRIO(A) causados por fenômenos da natureza, como enchentes, tempestades, vendavais ou raios. O(A) LOCATÁRIO(A) deverá comunicar qualquer ocorrência imediatamente.`,
  },
  {
    id: 'clause-17',
    title: 'Fiador',
    content: `O(A) FIADOR(A) acima qualificado(a) assume a posição de devedor(a) solidário(a) do(a) LOCATÁRIO(A), respondendo com todos os seus bens presentes e futuros pelo cumprimento integral das obrigações assumidas neste contrato.`,
  },
  {
    id: 'clause-18',
    title: 'Foro Competente',
    content: `As partes contratantes obrigam-se por si, herdeiros e/ou sucessores, elegendo o Foro da Cidade de ${"{CITY}"}, para o processamento de qualquer ação oriunda da presente avença, renunciando a qualquer outro.`,
  },
];
