import { CompanySize, CreditPurpose, SimulationData, CreditLineRecommendation, CreditLineOption } from './types';

// --- DATA FROM CSV "PORTE" TAB ---
export const PORTE_RESPONSES: Record<string, string> = {
  [CompanySize.MEI]: `Caro Sr. [NOME], verificamos aqui algumas possibilidades de linhas de acordo com o porte da empresa. No caso de MEI, é um pouco mais complicado a disponibilidade de linhas focadas neste porte. Aconselhamos sempre os empreendedores individuais a procurarem o seu banco onde já possuam uma boa relação, para que a análise seja feita lá mesmo tendo em vista a sua movimentação financeira. Normalmente os bancos comerciais e principalmente as cooperativas de créditos, bancos fintechs (exemplo Nu Bank) ou plataformas P2P possuem linhas específicas para este público específico.

•   Gostamos de deixar claro que o nosso trabalho no NAC é ajudar as empresas a encontrarem linhas de fomento que sejam mais propícias ao seu porte e as suas demandas (sem a garantia de que os bancos irão aprovar a operação).

•   Nossas recomendações não levam em consideração a falta da CND, garantias e algum possível protesto em instituições a exemplo do SERASA/SPC. Os bancos irão fazer uma análise mais criteriosa da saúde financeira da empresa tomando como base o último exercício fiscal. Baseado nestes valores, o montante aprovado normalmente equivale de 3 a 4 meses de faturamento.`,

  [CompanySize.MICRO]: `Caro Sr. [NOME], verificamos aqui algumas possibilidades de linhas de acordo com o porte de Microempresa. Gostamos de deixar claro que o nosso trabalho no NAC é ajudar as empresas a encontrarem linhas de fomento que sejam mais propícias ao seu porte e as suas demandas (sem a garantia de que os bancos irão aprovar a operação).

•   Nossas recomendações não levam em consideração a falta da CND, garantias e algum possível protesto em instituições a exemplo do SERASA/SPC. Os bancos irão fazer uma análise mais criteriosa da saúde financeira da empresa tomando como base o último exercício fiscal. Baseado nestes valores, o montante aprovado normalmente equivale de 3 a 4 meses de faturamento.`,

  [CompanySize.EPP]: `Caro Sr. [NOME], verificamos aqui algumas possibilidades de linhas de acordo com o porte de EPP. Gostamos de deixar claro que o nosso trabalho no NAC é ajudar as empresas a encontrarem linhas de fomento que sejam mais propícias ao seu porte e as suas demandas (sem a garantia de que os bancos irão aprovar a operação).

•   Nossas recomendações não levam em consideração a falta da CND, garantias e algum possível protesto em instituições a exemplo do SERASA/SPC. Os bancos irão fazer uma análise mais criteriosa da saúde financeira da empresa tomando como base o último exercício fiscal. Baseado nestes valores, o montante aprovado normalmente equivale de 3 a 4 meses de faturamento.`,

  [CompanySize.MEDIA]: `Caro Sr. [NOME], verificamos aqui algumas possibilidades de linhas de acordo com o porte de Média Empresa. Gostamos de deixar claro que o nosso trabalho no NAC é ajudar as empresas a encontrarem linhas de fomento que sejam mais propícias ao seu porte e as suas demandas (sem a garantia de que os bancos irão aprovar a operação).

•   Nossas recomendações não levam em consideração a falta da CND, garantias e algum possível protesto em instituições a exemplo do SERASA/SPC. Os bancos irão fazer uma análise mais criteriosa da saúde financeira da empresa tomando como base o último exercício fiscal. Caso a empresa seja considerada um grupo econômico, alguns bancos vão analisar cada empresa de forma separada e lhe propor um tipo de linha específica, já outros bancos irão usar os dados consolidados das empresas do grupo. Baseado nestes valores, o montante aprovado normalmente equivale de 3 a 4 meses de faturamento.`,

  [CompanySize.GRANDE]: `Caro Sr. [NOME], verificamos aqui algumas possibilidades de linhas de acordo com o porte de Grande Empresa. Gostamos de deixar claro que o nosso trabalho no NAC é ajudar as empresas a encontrarem linhas de fomento que sejam mais propícias ao seu porte e as suas demandas (sem a garantia de que os bancos irão aprovar a operação).

•   Nossas recomendações não levam em consideração a falta da CND, garantias e algum possível protesto em instituições a exemplo do SERASA/SPC. Os bancos irão fazer uma análise mais criteriosa da saúde financeira da empresa tomando como base o último exercício fiscal. Caso a empresa seja considerada um grupo econômico, alguns bancos vão analisar cada empresa de forma separada e lhe propor um tipo de linha específica, já outros bancos irão usar os dados consolidados das empresas do grupo. Baseado nestes valores, o montante aprovado normalmente equivale de 3 a 4 meses de faturamento.`
};

// --- SIMULATION HELPER FUNCTIONS ---

export const formatCurrency = (value: number) => {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
};

export const formatCompactCurrency = (value: number) => {
  if (value >= 1000000) {
    return (value / 1000000).toFixed(1).replace('.0', '') + 'M';
  }
  if (value >= 1000) {
    return (value / 1000).toFixed(0) + 'k';
  }
  return value.toString();
};

export const shortenName = (name: string): string => {
  const map: Record<string, string> = {
    "PRONAMPE": "PRONAMPE",
    "Pronampe BRDE SC 2025": "Pronampe BRDE",
    "Pronampe SC (BADESC)": "Pronampe SC",
    "BNDES Crédito Pequenas Empresas": "BNDES Peq. Emp.",
    "BADESC - Soluções de Crédito (Giro)": "BADESC Giro",
    "BRDE - Capital de Giro": "BRDE Giro",
    "Antecipação de Recebíveis": "Antecipação",
    "BNDES Finame - BK": "Finame BK",
    "BNDES Finame - Baixo Carbono": "Finame Carbono",
    "BADESC - Projetos de Investimento": "BADESC Invest.",
    "Cartão BNDES": "Cartão BNDES",
    "Leasing de Máquinas": "Leasing",
    "BRDE - Indústria, Comércio e Serviços": "BRDE Invest.",
    "FINEP Inovacred": "Inovacred",
    "BNDES Soluções Tecnológicas": "BNDES Tec.",
    "BRDE Inova / BADESC Inovacred": "Inova Regional",
    "BNDES Finame - Caminhões e Ônibus": "Finame Pesados",
    "BRDE - Logística e Transporte": "BRDE Logística",
    "Crédito Direto ao Consumidor (CDC) / Leasing": "CDC/Leasing",
    "Portabilidade de Crédito": "Portabilidade",
    "Crédito com Garantia de Imóvel (CGI)": "Home Equity",
    "BRDE - Recuperação e Reestruturação": "BRDE Recup.",
    "BNDES Automático": "BNDES Auto",
    "BNDES Finame - Materiais Industrializados": "BNDES Mat.",
    "Vendor": "Vendor",
    "BNDES Exim Pré-embarque": "BNDES Exim",
    "Adiantamento sobre Contrato de Câmbio (ACC/ACE)": "ACC/ACE",
    "FINEP Inovacred 4.0": "Inovacred 4.0",
    "BNDES Finame - Máquinas 4.0": "Finame 4.0"
  };
  return map[name] || name.substring(0, 15);
};

// Helper to calculate Price Table (Sistema Francês) with Grace Period
export const calculateSimulation = (loanAmount: number, maxLimit: number, option: CreditLineOption): { text: string, data: SimulationData } => {
  let principal = loanAmount > 0 ? loanAmount : (maxLimit * 0.85); 
  
  if (loanAmount > maxLimit) {
    principal = maxLimit;
  }
  
  const months = option.maxMonths || 0;
  const gracePeriod = option.gracePeriod || 0;
  const amortizationMonths = months - gracePeriod;

  const rateAnnual = option.rateAnnualEstimate || 0;
  const rateMonthly = rateAnnual > 0 ? Math.pow(1 + rateAnnual, 1 / 12) - 1 : 0;

  const gracePeriodMonthlyPayment = principal * rateMonthly;

  let amortizationPayment = 0;
  if (amortizationMonths > 0 && rateMonthly > 0) {
      amortizationPayment = principal * (
          (rateMonthly * Math.pow(1 + rateMonthly, amortizationMonths)) /
          (Math.pow(1 + rateMonthly, amortizationMonths) - 1)
      );
  } else if (amortizationMonths > 0) {
      amortizationPayment = principal / amortizationMonths;
  }

  const totalGraceCost = gracePeriod * gracePeriodMonthlyPayment;
  const totalAmortizationCost = amortizationMonths * amortizationPayment;
  const totalPayment = totalGraceCost + totalAmortizationCost;
  const totalInterest = totalPayment - principal;

  const formatVal = (val: any, formatter: (v: number) => string, suffix: string = '') => {
    if (val === undefined || val === null || isNaN(val) || val === 0) return '---';
    return formatter(val) + suffix;
  };

  const text = option.publishSimulation ? `
    *   **Simulação Estimada:**
        *   Valor Financiado: ${formatCurrency(principal)}
        *   Prazo Total: ${months > 0 ? months + ' meses' : '---'} (${gracePeriod > 0 ? gracePeriod + ' meses de carência' : 'sem carência'})
        *   Parcela (Pós-carência): ${rateAnnual > 0 ? formatCurrency(amortizationPayment) : '---'}
        *   Total Final Estimado: ${rateAnnual > 0 ? formatCurrency(totalPayment) : '---'} ${rateAnnual > 0 ? `(Juros aprox: ${formatCurrency(totalInterest)})` : ''}
  ` : '';

  return {
    text,
    data: {
      name: option.title,
      principal,
      months,
      gracePeriod,
      amortizationMonths,
      monthlyPayment: amortizationPayment,
      gracePeriodMonthlyPayment,
      totalInterest,
      totalPayment,
      annualRate: rateAnnual
    }
  };
};

// --- INITIAL DATA FOR REPOSITORY ---
export const INITIAL_CREDIT_LINES: CreditLineOption[] = [
  // CAPITAL_GIRO
  {
    id: '1',
    title: 'Pronampe BRDE SC 2025',
    description: `Linha permanente de apoio às micro e pequenas empresas (Faturamento até R$ 4.8M). Conta com garantia do FGO, dispensando garantias reais em muitos casos.
    • Público-alvo: ME e EPP.
    • Taxa: Selic (15% a.a.) + 6% a.a. (aprox. 21% a.a. total).
    • Prazo: Até 48 meses (inclui carência).
    • Carência: Até 11 meses.
    • Link: https://www.brde.com.br`,
    rateAnnualEstimate: 0.21,
    maxMonths: 48,
    gracePeriod: 11,
    applicableSizes: [CompanySize.MICRO, CompanySize.EPP],
    applicablePurposes: [CreditPurpose.CAPITAL_GIRO],
    alwaysShow: true,
    publishSimulation: true
  },
  {
    id: '2',
    title: 'Pronampe SC (BADESC)',
    description: `Programa de apoio às MPEs catarinenses com subsídio de juros (sujeito à disponibilidade orçamentária do governo estadual).
    • Público-alvo: ME e EPP com faturamento até R$ 4.8M.
    • Taxa: Selic (15% a.a.) + 6% a.a. (aprox. 21% a.a.).
    • Prazo: Até 48 meses.
    • Carência: Até 12 meses.
    • Link: https://www.badesc.gov.br`,
    rateAnnualEstimate: 0.21,
    maxMonths: 48,
    gracePeriod: 12,
    applicableSizes: [CompanySize.MICRO, CompanySize.EPP],
    applicablePurposes: [CreditPurpose.CAPITAL_GIRO],
    alwaysShow: false,
    publishSimulation: true
  },
  {
    id: '3',
    title: 'PRONAMPE',
    description: `Programa Nacional de Apoio às Microempresas e Empresas de Pequeno Porte. Utiliza o FGO (Fundo Garantidor de Operações) para garantir até 100% da operação (limitado à garantia do fundo).
    • Taxa: Selic (15% a.a.) + 6% a.a. (aprox. 21% a.a.).
    • Prazo: 48 meses (máximo).
    • Carência: Até 11 meses.
    • Link: https://www.gov.br/empresas-e-negocios/pt-br/credito/pronampe`,
    rateAnnualEstimate: 0.21,
    maxMonths: 48,
    gracePeriod: 11,
    applicableSizes: [CompanySize.MICRO, CompanySize.EPP],
    applicablePurposes: [CreditPurpose.CAPITAL_GIRO],
    alwaysShow: true,
    publishSimulation: true
  },
  {
    id: '4',
    title: 'BNDES Crédito Pequenas Empresas',
    description: `Crédito livre para manutenção e geração de empregos. Não exige destinação específica (capital de giro livre).
    • Taxa: A partir de 16.5% a.a. (estimada TLP + Spread).
    • Prazo: Até 60 meses.
    • Carência: Até 24 meses.
    • Link: https://www.bndes.gov.br`,
    rateAnnualEstimate: 0.165,
    maxMonths: 60,
    gracePeriod: 24,
    applicableSizes: [CompanySize.MICRO, CompanySize.EPP, CompanySize.MEDIA],
    applicablePurposes: [CreditPurpose.CAPITAL_GIRO],
    alwaysShow: false,
    publishSimulation: true
  },
  {
    id: '5',
    title: 'BADESC - Soluções de Crédito (Giro)',
    description: `Capital de giro associado ou puro para empresas catarinenses.
    • Prazo: Até 48 meses.
    • Carência: Até 12 meses.
    • Link: https://www.badesc.gov.br`,
    rateAnnualEstimate: 0.18,
    maxMonths: 48,
    gracePeriod: 12,
    applicableSizes: [CompanySize.MICRO, CompanySize.EPP, CompanySize.MEDIA, CompanySize.GRANDE],
    applicablePurposes: [CreditPurpose.CAPITAL_GIRO],
    alwaysShow: false,
    publishSimulation: true
  },
  {
    id: '6',
    title: 'BRDE - Capital de Giro',
    description: `Destinado a empresas da região Sul para recomposição de caixa e estoque.
    • Link: https://www.brde.com.br`,
    rateAnnualEstimate: 0.175,
    maxMonths: 60,
    gracePeriod: 12,
    applicableSizes: [CompanySize.MICRO, CompanySize.EPP, CompanySize.MEDIA, CompanySize.GRANDE],
    applicablePurposes: [CreditPurpose.CAPITAL_GIRO, CreditPurpose.MATERIAS_PRIMAS],
    alwaysShow: false,
    publishSimulation: true
  },
  {
    id: '7',
    title: 'Antecipação de Recebíveis',
    description: `Transforme suas vendas a prazo em dinheiro à vista. Ideal para fluxo de caixa imediato sem endividamento de longo prazo. Taxas costumam ser menores que o cheque especial.`,
    rateAnnualEstimate: 0.14,
    maxMonths: 12,
    gracePeriod: 0,
    applicableSizes: [CompanySize.MEI, CompanySize.MICRO, CompanySize.EPP, CompanySize.MEDIA, CompanySize.GRANDE],
    applicablePurposes: [CreditPurpose.CAPITAL_GIRO],
    alwaysShow: false,
    publishSimulation: true
  },
  // MAQUINAS_EQUIPAMENTOS
  {
    id: '8',
    title: 'BNDES Finame - BK',
    description: `A linha mais tradicional para aquisição de máquinas e equipamentos novos, de fabricação nacional, credenciados no BNDES.
    • Financiamento: Até 100%.
    • Prazo: Até 10 anos.
    • Carência: Até 24 meses.
    • Link: https://www.bndes.gov.br`,
    rateAnnualEstimate: 0.15,
    maxMonths: 120,
    gracePeriod: 24,
    applicableSizes: [CompanySize.MICRO, CompanySize.EPP, CompanySize.MEDIA, CompanySize.GRANDE],
    applicablePurposes: [CreditPurpose.MAQUINAS_EQUIPAMENTOS],
    alwaysShow: true,
    publishSimulation: true
  },
  {
    id: '9',
    title: 'BNDES Finame - Baixo Carbono',
    description: `Condições especiais para aquisição de equipamentos com eficiência energética ou energia renovável (placas solares, eólicas).
    • Link: https://www.bndes.gov.br`,
    rateAnnualEstimate: 0.14,
    maxMonths: 120,
    gracePeriod: 24,
    applicableSizes: [CompanySize.MICRO, CompanySize.EPP, CompanySize.MEDIA, CompanySize.GRANDE],
    applicablePurposes: [CreditPurpose.MAQUINAS_EQUIPAMENTOS],
    alwaysShow: false,
    publishSimulation: true
  },
  {
    id: '10',
    title: 'Cartão BNDES',
    description: `Crédito rotativo e pré-aprovado para aquisição de mais de 270 mil itens no portal. Limite de até R$ 2 Milhões por banco emissor.
    • Prazo: Até 48 meses com parcelas fixas.
    • Link: https://www.cartaobndes.gov.br`,
    rateAnnualEstimate: 0.16,
    maxMonths: 48,
    gracePeriod: 0,
    applicableSizes: [CompanySize.MICRO, CompanySize.EPP, CompanySize.MEDIA],
    applicablePurposes: [CreditPurpose.MAQUINAS_EQUIPAMENTOS],
    alwaysShow: false,
    publishSimulation: true
  },
  {
    id: '11',
    title: 'BADESC - Projetos de Investimento',
    description: `Financiamento para ampliação, modernização e compra de equipamentos para empresas em SC.
    • Link: https://www.badesc.gov.br`,
    rateAnnualEstimate: 0.17,
    maxMonths: 96,
    gracePeriod: 24,
    applicableSizes: [CompanySize.MICRO, CompanySize.EPP, CompanySize.MEDIA, CompanySize.GRANDE],
    applicablePurposes: [CreditPurpose.MAQUINAS_EQUIPAMENTOS, CreditPurpose.OBRAS_CIVIS],
    alwaysShow: false,
    publishSimulation: true
  },
  {
    id: '12',
    title: 'BRDE - Indústria, Comércio e Serviços',
    description: `Apoio a projetos de investimento fixo e aquisição de máquinas isoladas.
    • Link: https://www.brde.com.br`,
    rateAnnualEstimate: 0.165,
    maxMonths: 120,
    gracePeriod: 24,
    applicableSizes: [CompanySize.MICRO, CompanySize.EPP, CompanySize.MEDIA, CompanySize.GRANDE],
    applicablePurposes: [CreditPurpose.MAQUINAS_EQUIPAMENTOS, CreditPurpose.OBRAS_CIVIS],
    alwaysShow: false,
    publishSimulation: true
  },
  {
    id: '13',
    title: 'Leasing de Máquinas',
    description: `Arrendamento mercantil financeiro. O bem fica em nome do banco até a quitação. Vantagem fiscal para empresas no Lucro Real (abatimento no IR).`,
    rateAnnualEstimate: 0.18,
    maxMonths: 60,
    gracePeriod: 0,
    applicableSizes: [CompanySize.MEDIA, CompanySize.GRANDE],
    applicablePurposes: [CreditPurpose.MAQUINAS_EQUIPAMENTOS],
    alwaysShow: false,
    publishSimulation: true
  },
  // MAQUINAS_40
  {
    id: '14',
    title: 'FINEP Inovacred 4.0',
    description: `Financiamento para digitalização da indústria e adoção de tecnologias 4.0 (IoT, Big Data, Robótica).
    • Taxa: TR + 5% a.a. (estimada).
    • Prazo: Até 96 meses.
    • Carência: Até 24 meses.
    • Link: http://www.finep.gov.br/apoio-e-financiamento-externa/o-que-apoiamos`,
    rateAnnualEstimate: 0.08,
    maxMonths: 96,
    gracePeriod: 24,
    applicableSizes: [CompanySize.MICRO, CompanySize.EPP, CompanySize.MEDIA],
    applicablePurposes: [CreditPurpose.MAQUINAS_40],
    alwaysShow: true,
    publishSimulation: true
  },
  {
    id: '15',
    title: 'BNDES Finame - Máquinas 4.0',
    description: `Aquisição de máquinas e equipamentos com tecnologia 4.0 embarcada e serviços de integração.
    • Link: https://www.bndes.gov.br`,
    rateAnnualEstimate: 0.145,
    maxMonths: 120,
    gracePeriod: 24,
    applicableSizes: [CompanySize.MICRO, CompanySize.EPP, CompanySize.MEDIA, CompanySize.GRANDE],
    applicablePurposes: [CreditPurpose.MAQUINAS_40],
    alwaysShow: false,
    publishSimulation: true
  },
  // INOVACAO
  {
    id: '16',
    title: 'FINEP Inovacred',
    description: `Financiamento descentralizado para empresas com receita até R$ 90M. Cobre desenvolvimento de novos produtos, processos ou serviços.
    • Financiamento: Até 90% do projeto.
    • Taxa: TR + Juros baixos (variável conforme grau de inovação).
    • Prazo: Até 96 meses.
    • Carência: Até 24 meses.
    • Link: http://www.finep.gov.br/apoio-e-financiamento-externa/o-que-apoiamos`,
    rateAnnualEstimate: 0.09,
    maxMonths: 96,
    gracePeriod: 24,
    applicableSizes: [CompanySize.MICRO, CompanySize.EPP, CompanySize.MEDIA],
    applicablePurposes: [CreditPurpose.INOVACAO],
    alwaysShow: true,
    publishSimulation: true
  },
  {
    id: '17',
    title: 'BNDES Soluções Tecnológicas',
    description: `Financiamento para compra de serviços tecnológicos, softwares e patentes. Processo simplificado.
    • Valor Mínimo: R$ 50 mil.
    • Link: https://www.bndes.gov.br`,
    rateAnnualEstimate: 0.15,
    maxMonths: 60,
    gracePeriod: 12,
    applicableSizes: [CompanySize.MICRO, CompanySize.EPP, CompanySize.MEDIA, CompanySize.GRANDE],
    applicablePurposes: [CreditPurpose.INOVACAO],
    alwaysShow: false,
    publishSimulation: true
  },
  {
    id: '18',
    title: 'BRDE Inova / BADESC Inovacred',
    description: `Agentes repassadores da FINEP em SC e Região Sul. Operacionalizam o Inovacred Expresso e 4.0.
    • Link: https://www.brde.com.br / https://www.badesc.gov.br`,
    rateAnnualEstimate: 0.10,
    maxMonths: 96,
    gracePeriod: 24,
    applicableSizes: [CompanySize.MICRO, CompanySize.EPP, CompanySize.MEDIA],
    applicablePurposes: [CreditPurpose.INOVACAO],
    alwaysShow: false,
    publishSimulation: true
  },
  // VEICULOS
  {
    id: '19',
    title: 'BNDES Finame - Caminhões e Ônibus',
    description: `Para aquisição de veículos pesados de carga e transporte de passageiros (caminhões, chassis, ônibus), novos e nacionais.
    • Prazo: Até 10 anos.
    • Link: https://www.bndes.gov.br`,
    rateAnnualEstimate: 0.155,
    maxMonths: 120,
    gracePeriod: 6,
    applicableSizes: [CompanySize.MICRO, CompanySize.EPP, CompanySize.MEDIA, CompanySize.GRANDE],
    applicablePurposes: [CreditPurpose.VEICULOS],
    alwaysShow: true,
    publishSimulation: true
  },
  {
    id: '20',
    title: 'BRDE - Logística e Transporte',
    description: `Financiamento para frotas e logística.
    • Link: https://www.brde.com.br`,
    rateAnnualEstimate: 0.16,
    maxMonths: 96,
    gracePeriod: 12,
    applicableSizes: [CompanySize.MICRO, CompanySize.EPP, CompanySize.MEDIA, CompanySize.GRANDE],
    applicablePurposes: [CreditPurpose.VEICULOS],
    alwaysShow: false,
    publishSimulation: true
  },
  {
    id: '21',
    title: 'Crédito Direto ao Consumidor (CDC) / Leasing',
    description: `Linhas comerciais padrão para veículos leves e utilitários. Mais ágil, porém com taxas de mercado convencionais.`,
    rateAnnualEstimate: 0.19,
    maxMonths: 60,
    gracePeriod: 0,
    applicableSizes: [CompanySize.MEI, CompanySize.MICRO, CompanySize.EPP, CompanySize.MEDIA, CompanySize.GRANDE],
    applicablePurposes: [CreditPurpose.VEICULOS],
    alwaysShow: false,
    publishSimulation: true
  },
  // REFINANCIAMENTO
  {
    id: '22',
    title: 'Portabilidade de Crédito',
    description: `Transferência de dívida bancária de uma instituição para outra com melhores taxas. Direito garantido pelo Banco Central.`,
    rateAnnualEstimate: 0.17,
    maxMonths: 60,
    gracePeriod: 0,
    applicableSizes: [CompanySize.MICRO, CompanySize.EPP, CompanySize.MEDIA, CompanySize.GRANDE],
    applicablePurposes: [CreditPurpose.REFINANCIAMENTO],
    alwaysShow: false,
    publishSimulation: true
  },
  {
    id: '23',
    title: 'Crédito com Garantia de Imóvel (CGI)',
    description: `Também conhecido como Home Equity. Permite alongar o prazo e reduzir juros oferecendo um imóvel quitado como garantia.
    • Prazo: Até 240 meses (20 anos).
    • Taxa: A partir de 12% a.a. + IPCA.`,
    rateAnnualEstimate: 0.15,
    maxMonths: 240,
    gracePeriod: 6,
    applicableSizes: [CompanySize.MICRO, CompanySize.EPP, CompanySize.MEDIA, CompanySize.GRANDE],
    applicablePurposes: [CreditPurpose.REFINANCIAMENTO],
    alwaysShow: true,
    publishSimulation: true
  },
  {
    id: '24',
    title: 'BRDE - Recuperação e Reestruturação',
    description: `Linhas específicas para empresas que precisam reestruturar seu passivo e recuperar capacidade de investimento.
    • Link: https://www.brde.com.br`,
    rateAnnualEstimate: 0.18,
    maxMonths: 72,
    gracePeriod: 12,
    applicableSizes: [CompanySize.MEDIA, CompanySize.GRANDE],
    applicablePurposes: [CreditPurpose.REFINANCIAMENTO],
    alwaysShow: false,
    publishSimulation: true
  },
  // OBRAS_CIVIS
  {
    id: '25',
    title: 'BNDES Automático',
    description: `Financiamento de projetos de investimento (incluindo obras) até R$ 150 Milhões.
    • Link: https://www.bndes.gov.br`,
    rateAnnualEstimate: 0.15,
    maxMonths: 180,
    gracePeriod: 24,
    applicableSizes: [CompanySize.EPP, CompanySize.MEDIA, CompanySize.GRANDE],
    applicablePurposes: [CreditPurpose.OBRAS_CIVIS],
    alwaysShow: true,
    publishSimulation: true
  },
  // MATERIAS_PRIMAS
  {
    id: '26',
    title: 'BNDES Finame - Materiais Industrializados',
    description: `Financiamento à aquisição de materiais industrializados (insumos) de fabricação nacional para uso na atividade econômica.
    • Prazo: Até 60 meses.
    • Link: https://www.bndes.gov.br`,
    rateAnnualEstimate: 0.165,
    maxMonths: 60,
    gracePeriod: 12,
    applicableSizes: [CompanySize.MICRO, CompanySize.EPP, CompanySize.MEDIA, CompanySize.GRANDE],
    applicablePurposes: [CreditPurpose.MATERIAS_PRIMAS],
    alwaysShow: true,
    publishSimulation: true
  },
  {
    id: '27',
    title: 'Vendor',
    description: `A empresa vendedora financia o cliente (comprador) com garantia do banco. Permite melhores prazos para compra de matéria-prima.`,
    rateAnnualEstimate: 0.17,
    maxMonths: 12,
    gracePeriod: 0,
    applicableSizes: [CompanySize.MEDIA, CompanySize.GRANDE],
    applicablePurposes: [CreditPurpose.MATERIAS_PRIMAS],
    alwaysShow: false,
    publishSimulation: true
  },
  // EXPORTACAO
  {
    id: '28',
    title: 'BNDES Exim Pré-embarque',
    description: `Financiamento à produção de bens destinados à exportação.
    • Prazo: Até 36 meses.
    • Link: https://www.bndes.gov.br`,
    rateAnnualEstimate: 0.12,
    maxMonths: 36,
    gracePeriod: 6,
    applicableSizes: [CompanySize.EPP, CompanySize.MEDIA, CompanySize.GRANDE],
    applicablePurposes: [CreditPurpose.EXPORTACAO],
    alwaysShow: true,
    publishSimulation: true
  },
  {
    id: '29',
    title: 'Adiantamento sobre Contrato de Câmbio (ACC/ACE)',
    description: `Antecipação de recursos em moeda nacional ou estrangeira para empresas exportadoras. Taxas balizadas pelo mercado internacional.`,
    rateAnnualEstimate: 0.09,
    maxMonths: 24,
    gracePeriod: 0,
    applicableSizes: [CompanySize.EPP, CompanySize.MEDIA, CompanySize.GRANDE],
    applicablePurposes: [CreditPurpose.EXPORTACAO],
    alwaysShow: true,
    publishSimulation: true
  }
];

export const getOptionsForPurpose = (purpose: CreditPurpose, loanAmount: number, size: CompanySize, repository: CreditLineOption[]): CreditLineOption[] => {
  return repository.filter(opt => {
    // Basic filter by purpose and size
    const matchesPurpose = opt.applicablePurposes.includes(purpose);
    const matchesSize = opt.applicableSizes.includes(size);
    
    // Special logic for Pronampe SC (BADESC) - only if loanAmount <= 150k
    if (opt.title === 'Pronampe SC (BADESC)' && loanAmount > 150000) {
      return false;
    }

    return (matchesPurpose && matchesSize) || (opt.alwaysShow && matchesSize);
  });
};

// --- GARANTIAS STATIC TEXT ---
export const GARANTIAS_RESPONSE = `Garantias e Fundos Garantidores:

Um ponto crucial na obtenção de crédito é a apresentação das garantias. Para facilitar o acesso, indicamos o uso de Fundos Garantidores, que cobram uma taxa (encargo) mas cobrem boa parte do risco da operação para o banco.

FGI (Fundo Garantidor para Investimentos - BNDES): facilita a obtenção de crédito para capital de giro e investimento fixo.
Link:  https://www.bndes.gov.br


FGO (Fundo de Garantia de Operações - BB): muito utilizado no PRONAMPE.
Link: https://www.gov.br/empresas-e-negocios/pt-br/credito/pronampe


FAMPE (Sebrae):
Fundo de Aval exclusivo para pequenos negócios.
Link: https://sebrae.com.br

PEAC (Programa Emergencial de Acesso ao Crédito): garantias para PMEs.

Link: https://www.bndes.gov.br

Fintechs e Garantias Alternativas:

Para além dos bancos tradicionais, Fintechs de crédito (Ex: Creditas, Nexoos, Biva, Iouu) podem oferecer operações mais ágeis, aceitando garantias diferenciadas (imóveis, veículos) ou operando no modelo "Peer-to-Peer" (P2P) com avalistas, sem garantia real.`;

export const CLOSING_PHRASE = "Estamos à disposição para auxiliar no que for necessário e desejamos sucesso na busca pelo crédito ideal.";

export const LEGAL_DISCLAIMER = `**Aviso legal**: As informações como taxas, prazos, carências ou simulações contidas neste relatório podem ser alteradas a qualquer momento pelas devidas instituições sem aviso prévio. As simulações apresentadas aqui são meramente de caráter informativo para ajudar o empresário a ter uma noção prévia dos valores. Todas as informações reais, atualizadas e simuladas devem ser consultadas diretamente nos sites e instituições a quem pertencem.`;

export const MORE_INFO_TEXT = 'Para maiores informações sobre principais linhas de crédito, programas de apoio e mecanismos de financiamento acesse: https://observatorio.fiesc.com.br/publicacoes/e-books-nac';

export const generateLinhasResponse = (
  purposes: CreditPurpose[], 
  revenue: number,
  loanAmount: number,
  size: CompanySize,
  repository: CreditLineOption[]
): { text: string, simulations: SimulationData[], recommendations: CreditLineRecommendation[] } => {
  
  // Calculate Capacity
  const minLimit = revenue / 4;
  const maxLimit = revenue / 3;

  let fullText = "";
  let simulations: SimulationData[] = [];
  let recommendations: CreditLineRecommendation[] = [];

  // Default purpose if empty
  const activePurposes = purposes.length > 0 ? purposes : [CreditPurpose.CAPITAL_GIRO];
  const addedLineIds = new Set<string>();

  activePurposes.forEach(purpose => {
    // Get Options logic using repository
    const options = getOptionsForPurpose(purpose, loanAmount, size, repository);
    
    // Filter out lines already added in previous purposes
    const uniqueOptionsForPurpose = options.filter(opt => !addedLineIds.has(opt.id));
    
    if (uniqueOptionsForPurpose.length === 0) return;

    const header = `--- LINHAS PARA: ${purpose.toUpperCase()} ---`;
    fullText += `\n${header}\n`;
    
    const recItem: CreditLineRecommendation = {
        purpose: purpose,
        options: []
    };

    uniqueOptionsForPurpose.forEach(opt => {
        addedLineIds.add(opt.id);
        const simResult = calculateSimulation(loanAmount, maxLimit, opt);
        
        fullText += `\n### ${opt.title}\n`;
        fullText += `${opt.description}\n`;
        if (simResult.text) {
          fullText += `${simResult.text}\n`;
        }
        fullText += `\n`; // Extra paragraph space between lines
        
        simulations.push(simResult.data);
        recItem.options.push({
            title: opt.title,
            description: opt.description,
            simulation: opt.publishSimulation ? simResult.data : undefined
        });
    });

    recommendations.push(recItem);
  });

  // Comparison Table in Markdown
  if (simulations.length > 0) {
      fullText += `\n\n**Comparativo Financeiro Resumido:**\n`;
      fullText += `| Linha | Taxa (a.a) | Prazo | Carência | Parcela (Pós-carência) | Total Final |\n`;
      fullText += `| :--- | :---: | :---: | :---: | :---: | :---: |\n`;
      
      // Remove duplicates from simulations list (since alwaysShow might add them twice if they also match purpose)
      const uniqueSims = simulations.filter((v, i, a) => a.findIndex(t => t.name === v.name) === i);

      uniqueSims.forEach(s => {
          const ratePct = s.annualRate > 0 ? (s.annualRate * 100).toFixed(2) + '%' : '---';
          const grace = s.gracePeriod ? `${s.gracePeriod}m` : '---';
          const months = s.months ? `${s.months}x` : '---';
          const payment = s.annualRate > 0 ? formatCurrency(s.monthlyPayment) : '---';
          const total = s.annualRate > 0 ? formatCurrency(s.totalPayment) : '---';
          
          fullText += `| ${s.name} | ${ratePct} | ${months} | ${grace} | ${payment} | ${total} |\n`;
      });
  }

  return { text: fullText, simulations, recommendations };
};
