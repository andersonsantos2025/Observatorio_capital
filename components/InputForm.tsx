import React from 'react';
import { CreditPurpose, FormData } from '../types';
import { Calculator, DollarSign, Building2, Check, Wallet, Briefcase, Factory, Lightbulb, Truck, RefreshCw, HardHat, Package, Globe, Zap, Leaf, GraduationCap } from 'lucide-react';

interface InputFormProps {
  data: FormData;
  onChange: (data: FormData) => void;
  onGenerate: () => void;
  variant?: 'default' | 'compact';
  theme?: 'light' | 'dark';
}

const getPurposeIcon = (purpose: CreditPurpose) => {
    switch (purpose) {
        case CreditPurpose.CAPITAL_GIRO: return <Briefcase className="w-4 h-4" />;
        case CreditPurpose.MAQUINAS_EQUIPAMENTOS: return <Factory className="w-4 h-4" />;
        case CreditPurpose.MAQUINAS_40: return <Factory className="w-4 h-4 text-blue-400" />;
        case CreditPurpose.INOVACAO: return <Lightbulb className="w-4 h-4" />;
        case CreditPurpose.VEICULOS: return <Truck className="w-4 h-4" />;
        case CreditPurpose.REFINANCIAMENTO: return <RefreshCw className="w-4 h-4" />;
        case CreditPurpose.OBRAS_CIVIS: return <HardHat className="w-4 h-4" />;
        case CreditPurpose.MATERIAS_PRIMAS: return <Package className="w-4 h-4" />;
        case CreditPurpose.EXPORTACAO: return <Globe className="w-4 h-4" />;
        case CreditPurpose.ENERGIA: return <Zap className="w-4 h-4 text-yellow-500" />;
        case CreditPurpose.ESG: return <Leaf className="w-4 h-4 text-green-500" />;
        case CreditPurpose.TREINAMENTOS: return <GraduationCap className="w-4 h-4 text-purple-500" />;
        default: return <Wallet className="w-4 h-4" />;
    }
}

export const InputForm: React.FC<InputFormProps> = ({ 
  data, 
  onChange, 
  onGenerate, 
  variant = 'default',
  theme = 'light' 
}) => {
  const isCompact = variant === 'compact';
  const isDark = theme === 'dark';

  // Theme-based Classes
  const containerClass = isDark 
    ? 'bg-gray-800 border-gray-700 text-white shadow-none h-full'
    : 'bg-white border-gray-100 text-gray-800 shadow-lg h-full';

  const headingClass = isDark ? 'text-gray-100' : 'text-gray-800';
  const labelClass = isDark ? 'text-gray-400' : 'text-gray-700';
  const inputClass = isDark
    ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-500 focus:ring-blue-500 focus:border-blue-500'
    : 'bg-white border-gray-300 text-gray-900 placeholder-gray-400 focus:ring-blue-500 focus:border-blue-500';
  
  const checkboxContainerClass = isDark
    ? 'scrollbar-thin scrollbar-thumb-gray-600 scrollbar-track-transparent'
    : '';

  const formatCurrencyInput = (value: number): string => {
    if (!value && value !== 0) return '';
    return new Intl.NumberFormat('pt-BR', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value);
  };

  const parseCurrencyInput = (value: string): number => {
    // Remove all non-digits
    const cleanValue = value.replace(/\D/g, '');
    if (!cleanValue) return 0;
    // Treat the last two digits as decimals
    return parseInt(cleanValue, 10) / 100;
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    
    if (name === 'revenue' || name === 'loanAmount') {
      const numericValue = parseCurrencyInput(value);
      onChange({ ...data, [name]: numericValue });
    } else {
      onChange({ ...data, [name]: value });
    }
  };

  const togglePurpose = (purpose: CreditPurpose) => {
    const current = data.purpose;
    const isSelected = current.includes(purpose);
    if (isSelected) {
      onChange({ ...data, purpose: current.filter(p => p !== purpose) });
    } else {
      onChange({ ...data, purpose: [...current, purpose] });
    }
  };

  return (
    <div className={`rounded-xl border flex flex-col ${isCompact ? 'p-4' : 'p-6'} ${containerClass}`}>
      <h2 className={`font-bold flex items-center gap-2 ${isCompact ? 'text-sm mb-3' : 'text-xl mb-6'} ${headingClass}`}>
        <Building2 className="w-5 h-5 text-blue-500" />
        Dados da Empresa
      </h2>

      <div className={`flex-1 flex flex-col min-h-0 gap-3`}>
        
        {/* Company Name */}
        <div className="shrink-0">
          <label className={`block text-[10px] font-bold uppercase tracking-wider mb-1 ${labelClass}`}>Nome do Cliente / Empresa</label>
          <input
            type="text"
            name="companyName"
            value={data.companyName}
            onChange={handleChange}
            className={`w-full px-3 py-2 text-sm border rounded-lg focus:ring-2 transition-all ${inputClass}`}
            placeholder="Ex: Silva Indústria LTDA"
          />
        </div>

        {/* Grid for Revenue/Loan */}
        <div className={`shrink-0 grid grid-cols-2 gap-2`}>
          {/* Revenue */}
          <div>
            <label className={`block text-[10px] font-bold uppercase tracking-wider mb-1 ${labelClass}`}>Faturamento</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <span className={`text-xs font-bold ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>R$</span>
              </div>
              <input
                type="text"
                name="revenue"
                value={formatCurrencyInput(data.revenue)}
                onChange={handleChange}
                className={`w-full pl-8 pr-3 py-2 text-sm border rounded-lg focus:ring-2 transition-all ${inputClass}`}
                placeholder="0,00"
              />
            </div>
          </div>

          {/* Loan Amount */}
          <div>
            <label className={`block text-[10px] font-bold uppercase tracking-wider mb-1 ${labelClass}`}>Valor Necessário</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <DollarSign className={`w-3 h-3 ${isDark ? 'text-gray-500' : 'text-gray-400'}`} />
              </div>
              <input
                type="text"
                name="loanAmount"
                value={formatCurrencyInput(data.loanAmount)}
                onChange={handleChange}
                className={`w-full pl-8 pr-3 py-2 text-sm border rounded-lg focus:ring-2 transition-all ${inputClass}`}
                placeholder="0,00"
              />
            </div>
          </div>
        </div>

        {/* Credit Purpose - 3 COLUMNS IN COMPACT MODE */}
        <div className="flex-1 min-h-0 flex flex-col pt-1">
          <label className={`block text-[10px] font-bold uppercase tracking-wider mb-2 flex items-center gap-2 ${labelClass}`}>
             <Wallet className="w-3 h-3" /> Finalidade do Crédito
          </label>
          
          <div className={`overflow-y-auto flex-1 pr-1 ${checkboxContainerClass}`}>
            <div className={`grid ${isCompact ? 'grid-cols-3' : 'grid-cols-2'} gap-2`}>
              {Object.values(CreditPurpose).map((purpose) => {
                const isActive = data.purpose.includes(purpose);
                return (
                  <button
                    key={purpose}
                    onClick={() => togglePurpose(purpose)}
                    className={`
                      relative flex flex-col items-center justify-center p-2 rounded-xl border text-center transition-all duration-200 group gap-1
                      ${isCompact ? 'h-[65px]' : 'h-[80px]'}
                      ${isActive 
                        ? (isDark ? 'bg-blue-600/20 border-blue-500 text-white shadow-[0_0_15px_rgba(37,99,235,0.2)]' : 'bg-blue-50 border-blue-200 text-blue-700') 
                        : (isDark ? 'bg-gray-800 border-gray-700 text-gray-400 hover:border-gray-500 hover:bg-gray-750' : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50')
                      }
                    `}
                  >
                     <div className={`w-6 h-6 rounded-full border flex items-center justify-center shrink-0 transition-colors ${
                       isActive
                       ? (isDark ? 'bg-blue-500 border-blue-500 text-white' : 'bg-blue-600 border-blue-600 text-white')
                       : (isDark ? 'border-gray-600 bg-gray-900/50' : 'border-gray-200 bg-gray-50')
                    }`}>
                       {isActive ? <Check className="w-3 h-3" /> : getPurposeIcon(purpose)}
                    </div>
                    <span className={`text-[9px] font-bold leading-tight line-clamp-2 ${isActive ? (isDark ? 'text-blue-100' : 'text-blue-900') : ''}`}>
                      {purpose}
                    </span>
                    
                    {/* Active Glow Indicator for Dark Mode */}
                    {isActive && isDark && (
                        <div className="absolute inset-0 rounded-xl bg-blue-500/5 pointer-events-none" />
                    )}
                  </button>
                )
              })}
            </div>
          </div>
        </div>

        {/* Generate Button */}
        <button
          onClick={onGenerate}
          className="w-full shrink-0 flex justify-center items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white font-bold py-2.5 px-4 rounded-xl transition-all duration-200 shadow-lg hover:shadow-blue-900/50 hover:-translate-y-0.5 text-xs mt-1"
        >
          <Calculator className="w-4 h-4" />
          Gerar Análise
        </button>

      </div>
    </div>
  );
};