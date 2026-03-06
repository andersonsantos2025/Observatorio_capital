import React, { useState, useEffect } from 'react';
import { FormData, CreditPurpose, CompanySize, GenerationResult, CreditLineOption } from './types';
import { PORTE_RESPONSES, generateLinhasResponse, GARANTIAS_RESPONSE, CLOSING_PHRASE, MORE_INFO_TEXT, INITIAL_CREDIT_LINES, LEGAL_DISCLAIMER } from './constants';
import { InputForm } from './components/InputForm';
import { ResponsePreview } from './components/ResponsePreview';
import { UltrawideDashboard } from './components/UltrawideDashboard';
import { CreditLinesRepository } from './components/CreditLinesRepository';
import { TrendingUp, Monitor, LayoutTemplate, Database } from 'lucide-react';

const App: React.FC = () => {
  const [layoutMode, setLayoutMode] = useState<'standard' | 'ultrawide' | 'repository'>('standard');
  
  const normalizeCreditLines = (lines: any[]): CreditLineOption[] => {
    const sizeMap: Record<string, CompanySize> = {
      'MEI': CompanySize.MEI,
      'MICRO': CompanySize.MICRO,
      'Micro Empresa': CompanySize.MICRO,
      'EPP': CompanySize.EPP,
      'MEDIA': CompanySize.MEDIA,
      'Média Empresa': CompanySize.MEDIA,
      'GRANDE': CompanySize.GRANDE,
      'Grande Empresa': CompanySize.GRANDE,
    };

    const purposeMap: Record<string, CreditPurpose> = {
      'Capital de Giro': CreditPurpose.CAPITAL_GIRO,
      'Compra de Máquinas e Equipamentos': CreditPurpose.MAQUINAS_EQUIPAMENTOS,
      'Máquinas e Equipamentos': CreditPurpose.MAQUINAS_EQUIPAMENTOS,
      'Máquinas 4.0': CreditPurpose.MAQUINAS_40,
      'Máquinas e Equipamentos (Até 40%)': CreditPurpose.MAQUINAS_40,
      'Inovação': CreditPurpose.INOVACAO,
      'Veículos': CreditPurpose.VEICULOS,
      'Refinanciamento': CreditPurpose.REFINANCIAMENTO,
      'Obras Civis / Instalações': CreditPurpose.OBRAS_CIVIS,
      'Obras Civis': CreditPurpose.OBRAS_CIVIS,
      'Matérias-primas': CreditPurpose.MATERIAS_PRIMAS,
      'Matérias-Primas': CreditPurpose.MATERIAS_PRIMAS,
      'Exportação': CreditPurpose.EXPORTACAO,
      'Energia': CreditPurpose.ENERGIA,
      'ESG': CreditPurpose.ESG,
      'Treinamentos': CreditPurpose.TREINAMENTOS,
    };

    return lines.map(line => ({
      ...line,
      publishSimulation: line.publishSimulation !== undefined ? line.publishSimulation : true,
      applicableSizes: (line.applicableSizes || []).map((s: string) => sizeMap[s] || s),
      applicablePurposes: (line.applicablePurposes || []).map((p: string) => purposeMap[p] || p),
    }));
  };

  const [creditLines, setCreditLines] = useState<CreditLineOption[]>(() => {
    const saved = localStorage.getItem('credit_lines_repo');
    const initial = saved ? JSON.parse(saved) : INITIAL_CREDIT_LINES;
    return normalizeCreditLines(initial);
  });

  useEffect(() => {
    localStorage.setItem('credit_lines_repo', JSON.stringify(creditLines));
  }, [creditLines]);
  const [formData, setFormData] = useState<FormData>({
    companyName: '',
    revenue: 0,
    loanAmount: 0,
    purpose: [] // Initialized as empty array
  });

  const [result, setResult] = useState<GenerationResult | null>(null);

  // Fix: Use boolean flags to avoid TypeScript narrowing issues after early return
  const isStandard = layoutMode === 'standard';
  const isUltrawide = layoutMode === 'ultrawide';
  const isRepository = layoutMode === 'repository';

  const determineSize = (revenue: number): CompanySize => {
    // Revenue thresholds in BRL
    if (revenue <= 81000) return CompanySize.MEI;
    if (revenue <= 360000) return CompanySize.MICRO;
    if (revenue <= 4800000) return CompanySize.EPP;
    if (revenue <= 300000000) return CompanySize.MEDIA;
    return CompanySize.GRANDE;
  };

  const generateResponse = () => {
    const size = determineSize(formData.revenue);
    
    // 1. Porte Response
    let part1 = PORTE_RESPONSES[size] || PORTE_RESPONSES[CompanySize.MICRO];
    part1 = part1.replace(/\[NOME\]/g, formData.companyName || 'Empreendedor');

    // 2. Simulator Response (Faturamento / 3 and / 4)
    const minCredit = formData.revenue / 4;
    const maxCredit = formData.revenue / 3;
    
    const formatter = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
    
    const part2 = `
**Análise de Capacidade de Crédito (Simulador):**

Baseado no faturamento informado de ${formatter.format(formData.revenue)}, e considerando as práticas de mercado onde bancos financiam o equivalente de 3 a 4 meses de faturamento, o montante aprovado estimado situa-se entre:
*   **Mínimo:** ${formatter.format(minCredit)}
*   **Máximo:** ${formatter.format(maxCredit)}
    `;

    // 3. Linhas Response (Dynamic generation with per-line simulation)
    // Pass the array of selected purposes
    // Returns { text, simulations, recommendations }
    const linhasResult = generateLinhasResponse(formData.purpose, formData.revenue, formData.loanAmount, size, creditLines);
    const part3 = linhasResult.text;

    // 4. Garantias Response
    const part4 = GARANTIAS_RESPONSE;

    // Combine
    const fullText = `${part1}\n\n${part2}\n\n${part3}\n\n${part4}\n\n${LEGAL_DISCLAIMER}\n\n${MORE_INFO_TEXT}\n\n${CLOSING_PHRASE}`;

    setResult({
      part1_porte: part1,
      part2_simulador: part2,
      part2_simulador_data: { min: minCredit, max: maxCredit },
      recommendations: linhasResult.recommendations,
      part4_garantias: part4,
      moreInfo: MORE_INFO_TEXT,
      fullText: fullText,
      simulations: linhasResult.simulations
    });
  };

  if (isUltrawide) {
     return (
        <div className="w-full h-screen overflow-hidden bg-gray-900 flex items-center justify-center">
           <div className="relative">
              {/* Floating Toggle to return */}
              <button 
                 onClick={() => setLayoutMode('standard')}
                 className="absolute top-4 right-4 z-50 bg-white/10 hover:bg-white/20 text-white px-3 py-1 rounded backdrop-blur-md text-xs border border-white/20"
              >
                 Voltar ao Padrão
              </button>
              <UltrawideDashboard 
                 formData={formData}
                 onChange={setFormData}
                 onGenerate={generateResponse}
                 result={result}
              />
           </div>
        </div>
     );
  }

  return (
    <div className="min-h-screen bg-gray-100 font-sans">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-blue-600 p-2 rounded-lg">
              <TrendingUp className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-xl font-bold text-gray-900 tracking-tight">CreditLine Pro</h1>
          </div>
          
          <div className="flex items-center gap-4">
             {/* Layout Toggle */}
             <div className="bg-gray-100 p-1 rounded-lg flex text-sm">
                <button
                  onClick={() => setLayoutMode('repository')}
                  className={`px-3 py-1.5 rounded-md flex items-center gap-2 transition-all ${isRepository ? 'bg-white shadow-sm text-blue-700 font-medium' : 'text-gray-500 hover:text-gray-900'}`}
                >
                   <Database className="w-4 h-4" />
                   <span className="hidden sm:inline">Repositório</span>
                </button>
                <button
                  onClick={() => setLayoutMode('standard')}
                  className={`px-3 py-1.5 rounded-md flex items-center gap-2 transition-all ${isStandard ? 'bg-white shadow-sm text-blue-700 font-medium' : 'text-gray-500 hover:text-gray-900'}`}
                >
                   <LayoutTemplate className="w-4 h-4" />
                   <span className="hidden sm:inline">Padrão</span>
                </button>
                <button
                  onClick={() => setLayoutMode('ultrawide')}
                  className={`px-3 py-1.5 rounded-md flex items-center gap-2 transition-all ${isUltrawide ? 'bg-white shadow-sm text-blue-700 font-medium' : 'text-gray-500 hover:text-gray-900'}`}
                >
                   <Monitor className="w-4 h-4" />
                   <span className="hidden sm:inline">Monitor 3000px</span>
                </button>
             </div>
             
             <div className="text-sm text-gray-500 hidden md:block pl-4 border-l">
                Assistente de Análise NAC
             </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 min-h-[calc(100vh-64px)]">
        {isRepository ? (
          <div className="h-[calc(100vh-160px)] min-h-[600px]">
            <CreditLinesRepository creditLines={creditLines} onUpdate={setCreditLines} />
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* Left Column: Input */}
            <div className="lg:col-span-1">
              <InputForm 
                data={formData} 
                onChange={setFormData} 
                onGenerate={generateResponse} 
              />
            </div>

            {/* Right Column: Output */}
            <div className="lg:col-span-2 h-[800px] lg:h-[calc(100vh-160px)] min-h-[600px]">
              <ResponsePreview result={result} />
            </div>

          </div>
        )}
      </main>
    </div>
  );
};

export default App;