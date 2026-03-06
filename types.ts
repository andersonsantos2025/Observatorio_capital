export enum CompanySize {
  MEI = 'MEI',
  MICRO = 'Micro Empresa',
  EPP = 'EPP',
  MEDIA = 'Média Empresa',
  GRANDE = 'Grande Empresa'
}

export enum CreditPurpose {
  CAPITAL_GIRO = 'Capital de Giro',
  MAQUINAS_EQUIPAMENTOS = 'Compra de Máquinas e Equipamentos',
  MAQUINAS_40 = 'Máquinas 4.0',
  INOVACAO = 'Inovação',
  VEICULOS = 'Veículos',
  REFINANCIAMENTO = 'Refinanciamento',
  OBRAS_CIVIS = 'Obras Civis / Instalações',
  MATERIAS_PRIMAS = 'Matérias-primas',
  EXPORTACAO = 'Exportação',
  ENERGIA = 'Energia',
  ESG = 'ESG',
  TREINAMENTOS = 'Treinamentos'
}

export interface FormData {
  companyName: string;
  revenue: number; // Faturamento
  loanAmount: number; // Valor a ser financiado
  purpose: CreditPurpose[]; // Changed to array for multi-select
}

export interface SimulationData {
  name: string;
  principal: number;
  months: number;
  gracePeriod?: number;
  amortizationMonths?: number;
  monthlyPayment: number; // Amortization payment
  gracePeriodMonthlyPayment?: number; // Interest only payment during grace
  totalInterest: number;
  totalPayment: number;
  annualRate: number;
}

export interface CreditLineOption {
  id: string;
  title: string;
  description: string;
  rateAnnualEstimate: number; // Decimal (e.g. 0.15 for 15%)
  maxMonths: number;
  gracePeriod?: number; // Months
  applicableSizes: CompanySize[];
  applicablePurposes: CreditPurpose[];
  alwaysShow: boolean;
  publishSimulation: boolean;
}

export interface CreditLineRecommendation {
  purpose: string;
  options: {
    title: string;
    description: string; // Raw text, we will format it in the component
    simulation?: SimulationData;
  }[];
}

export interface GenerationResult {
  part1_porte: string; // Text for copy
  part2_simulador: string; // Text for copy
  part2_simulador_data: { min: number, max: number }; // Data for visual
  recommendations: CreditLineRecommendation[]; // Structured data for visual cards
  part4_garantias: string; // Text for copy
  moreInfo: string; // New field for the extra link
  fullText: string; // Full markdown for copy/clipboard
  simulations: SimulationData[]; // Flat list for global chart
}