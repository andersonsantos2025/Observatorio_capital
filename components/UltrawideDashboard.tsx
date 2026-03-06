
import React, { useState, useEffect, useRef, useMemo } from 'react';
import { FormData, GenerationResult, SimulationData } from '../types';
import { InputForm } from './InputForm';
import { formatCompactCurrency, shortenName, calculateSimulation, formatCurrency } from '../constants';
import { 
  TrendingUp, PlusCircle, Check, Play, BarChart2, Zap, Square, CheckSquare, 
  LayoutGrid, Monitor, Calendar, Percent, DollarSign, Clock, Activity, Globe, 
  Landmark, ArrowUpRight, ArrowDownRight, Minus, RefreshCw, Newspaper, Info, 
  ExternalLink, AlertTriangle, ChevronRight, MapPin, Factory, Building2, 
  Droplets, Zap as ZapIcon, TrendingDown, BarChart4, DollarSign as DollarIcon, 
  Hash, Scale, LineChart, Building, Briefcase, X, Maximize2, MessageSquare,
  Cpu, Rocket, Share2, Radio, Search, Filter, Twitter, Gavel
} from 'lucide-react';
import SantaCatarinaView from './SantaCatarinaView';
import IbovScView from './IbovScView';
import PolymarketView from './PolymarketView';
import { Company } from './StockCard';
import { GoogleGenAI } from "@google/genai";

interface UltrawideDashboardProps {
  formData: FormData;
  onChange: (data: FormData) => void;
  onGenerate: () => void;
  result: GenerationResult | null;
}

const CONTAINER_WIDTH = '3000px';
const CONTAINER_HEIGHT = '720px';

const CHART_COLORS = ['#3b82f6', '#10b981', '#f43f5e', '#a855f7', '#f59e0b', '#06b6d4', '#ec4899', '#8b5cf6'];

const TopTicker = () => {
  const [data] = useState([
    { label: 'IBOV', value: '127.500', change: '-0,85%', up: false },
    { label: 'S&P 500', value: '5.920', change: '+0,42%', up: true },
    { label: 'NASDAQ', value: '19.120', change: '+0,12%', up: true },
    { label: 'USD/BRL', value: '5,82', change: '+0,15%', up: true },
    { label: 'PETR4', value: '38,40', change: '-1,20%', up: false },
    { label: 'VALE3', value: '62,15', change: '+0,80%', up: true },
    { label: 'BNDES SELIC', value: '11,25%', change: '0,00%', up: true },
  ]);

  return (
    <div className="absolute top-0 left-0 w-full h-8 bg-black/90 backdrop-blur-xl border-b border-blue-500/20 z-[100] flex items-center overflow-hidden">
      <div className="flex animate-ticker whitespace-nowrap">
        {[...data, ...data].map((item, i) => (
          <div key={i} className="flex items-center gap-3 px-10 border-r border-gray-800/50 h-full">
            <span className="text-[10px] font-black text-gray-500 uppercase tracking-[0.2em]">{item.label}</span>
            <span className="text-xs font-mono font-bold text-white">{item.value}</span>
            <span className={`text-[10px] font-bold px-1.5 rounded-sm ${item.up ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'}`}>
              {item.change}
            </span>
          </div>
        ))}
      </div>
      <style>{`
        @keyframes ticker {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        .animate-ticker {
          animation: ticker 45s linear infinite;
        }
      `}</style>
    </div>
  );
};

const ListChecks = ({ className }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
        <path d="m3 17 2 2 4-4" /><path d="m3 7 2 2 4-4" /><path d="M13 6h8" /><path d="M13 12h8" /><path d="M13 18h8" />
    </svg>
);

const ModernDataVizChart: React.FC<{ simulations: SimulationData[]; hoveredLine: string | null; setHoveredLine: (name: string | null) => void; }> = ({ simulations, hoveredLine, setHoveredLine }) => {
    const [mousePos, setMousePos] = useState<{ x: number, y: number } | null>(null);
    const svgRef = useRef<SVGSVGElement>(null);

    const maxMonths = useMemo(() => simulations.length > 0 ? Math.max(...simulations.map(s => s.months), 12) : 12, [simulations]);
    const maxTotal = useMemo(() => simulations.length > 0 ? Math.max(...simulations.map(s => s.totalPayment), 100) : 100, [simulations]);
    const padding = 60; const width = 1200; const height = 450;
    
    const getX = (m: number) => padding + ((m / maxMonths) * (width - 2 * padding));
    const getY = (v: number) => height - padding - ((v / maxTotal) * (height - 2 * padding));

    const hoveredVal = useMemo(() => {
        if (!mousePos || !hoveredLine || simulations.length === 0) return null;
        const sim = simulations.find(s => s.name === hoveredLine);
        if (!sim) return null;

        const currentMonth = Math.max(0, Math.min(maxMonths, ((mousePos.x - padding) / (width - 2 * padding)) * maxMonths));
        
        let value = 0;
        const grace = sim.gracePeriod || 0;
        if (currentMonth <= grace) {
            value = (currentMonth / Math.max(1, grace)) * (grace * (sim.gracePeriodMonthlyPayment || 0));
        } else {
            const graceCost = grace * (sim.gracePeriodMonthlyPayment || 0);
            const remainingMonths = sim.months - grace;
            const progress = (currentMonth - grace) / Math.max(1, remainingMonths);
            value = graceCost + progress * (sim.totalPayment - graceCost);
        }
        return { month: Math.round(currentMonth), value };
    }, [mousePos, hoveredLine, simulations, maxMonths]);

    const handleMouseMove = (e: React.MouseEvent) => {
        if (!svgRef.current) return;
        const CTM = svgRef.current.getScreenCTM();
        if (!CTM) return;
        const x = (e.clientX - CTM.e) / CTM.a;
        const y = (e.clientY - CTM.f) / CTM.d;
        setMousePos({ x, y });
    };

    if (simulations.length === 0) return null;

    return (
      <div className="relative w-full h-full">
        {hoveredVal && mousePos && (
            <div 
                className="absolute z-50 pointer-events-none bg-black/95 border border-blue-500/50 p-4 rounded-2xl shadow-[0_0_30px_rgba(59,130,246,0.3)] backdrop-blur-xl"
                style={{ left: mousePos.x, top: mousePos.y - 110, transform: 'translateX(-50%)' }}
            >
                <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest border-b border-white/10 pb-2 mb-2">Monitor Temporal: Mês {hoveredVal.month}</p>
                <p className="text-xl font-mono font-black text-white">{formatCurrency(hoveredVal.value)}</p>
                <div className="flex items-center gap-2 mt-2">
                    <span className="w-2 h-2 rounded-full" style={{ backgroundColor: CHART_COLORS[simulations.findIndex(s => s.name === hoveredLine) % CHART_COLORS.length] }} />
                    <span className="text-[10px] font-bold text-blue-400 uppercase tracking-widest">{hoveredLine}</span>
                </div>
            </div>
        )}
        <svg 
            ref={svgRef}
            viewBox={`0 0 ${width} ${height}`} 
            className="w-full h-full overflow-visible font-mono"
            onMouseMove={handleMouseMove}
            onMouseLeave={() => { setMousePos(null); setHoveredLine(null); }}
        >
            {/* GRID Y */}
            {[0, 0.25, 0.5, 0.75, 1].map(tick => {
            const y = getY(tick * maxTotal);
            return (
                <g key={tick}>
                    <line x1={padding} y1={y} x2={width - padding} y2={y} stroke="#374151" strokeDasharray="6 6" className="opacity-30" />
                    <text x={padding - 10} y={y} fill="#6b7280" textAnchor="end" alignmentBaseline="middle" className="text-[10px]">{formatCompactCurrency(tick * maxTotal)}</text>
                </g>
            )
            })}
            
            {/* GRID X Labels */}
            {[0, 12, 24, 36, 48, 60, 120].filter(m => m <= maxMonths).map(m => {
                const x = getX(m);
                return (
                    <g key={m}>
                        <text x={x} y={height - padding + 25} fill="#6b7280" textAnchor="middle" className="text-[10px] uppercase font-bold">{m} Meses</text>
                    </g>
                )
            })}

            {simulations.map((sim, idx) => {
            const color = CHART_COLORS[idx % CHART_COLORS.length];
            const isHovered = hoveredLine === sim.name;
            const x0 = getX(0); const y0 = getY(0);
            const x1 = getX(sim.gracePeriod || 0); const y1 = getY((sim.gracePeriod || 0) * (sim.gracePeriodMonthlyPayment || 0));
            const x2 = getX(sim.months); const y2 = getY(sim.totalPayment);
            
            return (
                <g key={sim.name} onMouseEnter={() => setHoveredLine(sim.name)} className="cursor-pointer transition-all duration-300">
                    <path 
                        d={`M${x0},${y0} L${x1},${y1} L${x2},${y2}`} 
                        stroke={color} 
                        fill="none" 
                        strokeWidth={isHovered ? 6 : 3} 
                        opacity={hoveredLine ? (isHovered ? 1 : 0.1) : 0.7} 
                        strokeLinecap="round" 
                        strokeLinejoin="round"
                        className="transition-all"
                    />
                    <circle cx={x2} cy={y2} r={isHovered ? 7 : 4} fill={color} opacity={hoveredLine ? (isHovered ? 1 : 0.1) : 1} />
                </g>
            );
            })}
        </svg>
      </div>
    );
};

export const UltrawideDashboard: React.FC<UltrawideDashboardProps> = ({ 
  formData, 
  onChange, 
  onGenerate, 
  result 
}) => {
  const [monitorTab, setMonitorTab] = useState<'visual' | 'cards' | 'indicators' | 'news' | 'sc' | 'ibovsc' | 'polymarket'>('visual');
  const [scCompanies, setScCompanies] = useState<Company[]>([]);
  const [manualLines] = useState<SimulationData[]>([]);
  const [selectedLines, setSelectedLines] = useState<string[]>([]);
  const [hoveredLine, setHoveredLine] = useState<string | null>(null);

  useEffect(() => {
     if (result?.simulations) {
        const generatedNames = result.simulations.map(s => s.name);
        const manualNames = manualLines.map(s => s.name);
        setSelectedLines([...generatedNames, ...manualNames]);
     }
  }, [result, manualLines]);

  const toggleLine = (name: string) => {
     setSelectedLines(prev => prev.includes(name) ? prev.filter(l => l !== name) : [...prev, name]);
  };

  const allSimulations = [...(result?.simulations || []), ...manualLines];
  const displayedSimulations = allSimulations.filter(s => selectedLines.includes(s.name));
  const showTicker = monitorTab === 'news' || monitorTab === 'sc' || monitorTab === 'polymarket';

  return (
    <div className="bg-gray-950 font-sans text-gray-100 overflow-hidden relative" style={{ width: CONTAINER_WIDTH, height: CONTAINER_HEIGHT }}>
      {showTicker && <TopTicker />}
      
      <div className="absolute top-[-20%] right-[-10%] w-[50%] h-[150%] bg-blue-900/10 pointer-events-none blur-[150px]" />
      
      {/* TABS NAVIGATION */}
      <div className="absolute top-8 left-0 w-full flex justify-center pt-2 z-[90] pointer-events-none">
          <div className="bg-gray-900/80 backdrop-blur-xl border border-white/5 p-1 rounded-2xl shadow-[0_0_50px_rgba(0,0,0,0.5)] pointer-events-auto flex gap-1">
              {[
                { id: 'visual', label: 'Monitor de Fluxo', icon: Monitor },
                { id: 'cards', label: 'Matriz de Crédito', icon: LayoutGrid },
                { id: 'indicators', label: 'Indicadores Macro', icon: Activity },
                { id: 'news', label: 'Live News Terminal', icon: Radio },
                { id: 'sc', label: 'Santa Catarina Pulse', icon: MapPin },
                { id: 'ibovsc', label: 'Índice Regional SC', icon: TrendingUp },
                { id: 'polymarket', label: 'Polymarket Brazil', icon: Gavel }
              ].map(tab => (
                <button key={tab.id} onClick={() => setMonitorTab(tab.id as any)} className={`px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest flex items-center gap-2 transition-all ${monitorTab === tab.id ? 'bg-blue-600 text-white shadow-[0_0_20px_rgba(37,99,235,0.4)]' : 'text-gray-500 hover:text-white hover:bg-white/5'}`}>
                  <tab.icon className="w-4 h-4" /> {tab.label}
                </button>
              ))}
          </div>
      </div>
      
      <div className="h-full pt-10">
        {monitorTab === 'visual' && (
          <div className="flex w-full h-full p-8 gap-8 relative z-10 pt-20">
              <div className="w-[20%] flex flex-col gap-6 min-w-0 h-full">
                <div className="flex-[2.0] bg-gray-900/60 backdrop-blur-xl rounded-[2.5rem] border border-white/5 overflow-hidden shadow-2xl flex flex-col">
                    <InputForm data={formData} onChange={onChange} onGenerate={onGenerate} variant="compact" theme="dark" />
                </div>
                <div className="flex-[0.5] bg-gray-900/60 backdrop-blur-xl rounded-[2.5rem] border border-white/5 p-6 shadow-xl flex flex-col overflow-hidden">
                    <h3 className="text-xs font-black text-gray-500 flex items-center gap-2 uppercase tracking-[0.2em] mb-4">
                        <BarChart2 className="w-4 h-4 text-blue-500" /> Ativos Disponíveis
                    </h3>
                    <div className="overflow-y-auto pr-2 space-y-2 flex-1 scrollbar-thin scrollbar-thumb-gray-800">
                        {allSimulations.map((sim, idx) => (
                            <button key={idx} onClick={() => toggleLine(sim.name)} className={`w-full flex items-center justify-between p-3 rounded-xl border transition-all duration-300 group ${selectedLines.includes(sim.name) ? 'bg-blue-500/10 border-blue-500/30' : 'bg-transparent border-transparent hover:bg-white/5 hover:border-white/10'}`}>
                                <div className="flex items-center gap-3 truncate">
                                    <div className={`w-2.5 h-2.5 rounded-full ${selectedLines.includes(sim.name) ? 'shadow-[0_0_8px_#3b82f6]' : 'bg-gray-700'}`} style={{ backgroundColor: selectedLines.includes(sim.name) ? CHART_COLORS[allSimulations.findIndex(s => s.name === sim.name) % CHART_COLORS.length] : undefined }} />
                                    <span className={`text-[11px] font-bold truncate tracking-tight ${selectedLines.includes(sim.name) ? 'text-white' : 'text-gray-500'}`}>{shortenName(sim.name)}</span>
                                </div>
                            </button>
                        ))}
                    </div>
                </div>
              </div>
              
              <div className="w-[50%] flex flex-col h-full">
                <div className="flex-1 bg-gray-900/40 rounded-[3rem] border border-white/5 shadow-2xl relative overflow-hidden flex flex-col p-10">
                    <div className="flex-1 w-full h-full relative z-10">
                        {result ? <ModernDataVizChart simulations={displayedSimulations} hoveredLine={hoveredLine} setHoveredLine={setHoveredLine} /> : <div className="flex items-center justify-center h-full text-gray-700 font-black uppercase tracking-widest opacity-20">Aguardando Parâmetros de Entrada...</div>}
                    </div>
                </div>
              </div>

              <div className="w-[30%] flex flex-col gap-6 h-full overflow-hidden">
                 <div className="flex-1 bg-gray-900/60 backdrop-blur-2xl rounded-[2.5rem] border border-white/5 p-8 flex flex-col shadow-2xl">
                    <h3 className="text-sm font-black text-white flex items-center gap-3 uppercase tracking-widest mb-6">
                        <ListChecks className="w-5 h-5 text-blue-500" /> Resumo Consolidado
                    </h3>
                    <div className="flex-1 overflow-y-auto pr-2 space-y-4 scrollbar-thin scrollbar-thumb-gray-800">
                        {displayedSimulations.map((sim, idx) => {
                            const color = CHART_COLORS[allSimulations.findIndex(s => s.name === sim.name) % CHART_COLORS.length];
                            return (
                                <div key={idx} className="p-5 rounded-2xl bg-white/5 border border-white/5 group hover:border-white/20 transition-all" style={{ borderLeft: `4px solid ${color}` }}>
                                    <div className="flex justify-between items-start mb-3">
                                        <span className="text-xs font-black text-gray-300 uppercase tracking-widest">{shortenName(sim.name)}</span>
                                        <span className="text-xs font-mono font-bold px-2 py-0.5 rounded-full" style={{ backgroundColor: `${color}20`, color: color }}>{(sim.annualRate*100).toFixed(2)}% a.a.</span>
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <p className="text-[9px] font-bold text-gray-600 uppercase">Período</p>
                                            <p className="text-sm font-mono font-bold text-white">{sim.months}m</p>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-[9px] font-bold text-gray-600 uppercase">Custo Final</p>
                                            <p className="text-sm font-mono font-bold text-emerald-400">{formatCompactCurrency(sim.totalPayment)}</p>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                 </div>
              </div>
          </div>
        )}

        {monitorTab === 'news' && <LiveNewsTerminal />}
        {monitorTab === 'indicators' && <IndicatorsView />}
        {monitorTab === 'sc' && <SantaCatarinaView setSharedCompanies={setScCompanies} />}
        {monitorTab === 'ibovsc' && <IbovScView companies={scCompanies} />}
        {monitorTab === 'polymarket' && <PolymarketView />}
        
        {monitorTab === 'cards' && (
            <div className="w-full h-full p-12 pt-28 relative z-10 overflow-x-auto overflow-y-hidden">
                <div className="flex h-full gap-10 items-center px-10">
                    {displayedSimulations.map((sim, idx) => {
                        const color = CHART_COLORS[allSimulations.findIndex(s => s.name === sim.name) % CHART_COLORS.length];
                        return (
                            <div key={idx} className="w-[520px] h-[550px] shrink-0 bg-gray-900/80 backdrop-blur-2xl border border-white/5 rounded-[3.5rem] overflow-hidden flex flex-col group transition-all duration-500 hover:shadow-[0_0_40px_rgba(0,0,0,0.5)]">
                                <div className="h-4 w-full" style={{ backgroundColor: color }} />
                                <div className="p-12 flex-1 flex flex-col">
                                    <h3 className="text-4xl font-black text-white mb-8 tracking-tighter group-hover:text-white/90">{sim.name}</h3>
                                    
                                    <div className="grid grid-cols-2 gap-6 flex-1">
                                        <div className="p-6 bg-white/5 rounded-3xl border border-white/5">
                                            <span className="text-[10px] font-black text-gray-500 uppercase tracking-widest block mb-2">Valor Inicial</span>
                                            <span className="text-xl font-mono font-bold text-white">{formatCurrency(sim.principal)}</span>
                                        </div>
                                        <div className="p-6 bg-white/5 rounded-3xl border border-white/5">
                                            <span className="text-[10px] font-black text-gray-500 uppercase tracking-widest block mb-2">Taxa de Juros</span>
                                            <span className="text-xl font-mono font-bold" style={{ color: color }}>{(sim.annualRate*100).toFixed(2)}% a.a.</span>
                                        </div>
                                        <div className="p-6 bg-white/5 rounded-3xl border border-white/5">
                                            <span className="text-[10px] font-black text-gray-500 uppercase tracking-widest block mb-2">Valor da Parcela</span>
                                            <span className="text-xl font-mono font-bold text-white">{formatCurrency(sim.monthlyPayment)}</span>
                                        </div>
                                        <div className="p-6 bg-white/5 rounded-3xl border border-white/5">
                                            <span className="text-[10px] font-black text-gray-500 uppercase tracking-widest block mb-2">Prazo / Carência</span>
                                            <span className="text-xl font-mono font-bold text-white">{sim.months}m / {sim.gracePeriod || 0}m</span>
                                        </div>
                                        <div className="p-6 bg-red-500/5 rounded-3xl border border-red-500/10">
                                            <span className="text-[10px] font-black text-red-400/60 uppercase tracking-widest block mb-2">Juros Totais Pagos</span>
                                            <span className="text-xl font-mono font-bold text-red-400">{formatCurrency(sim.totalInterest)}</span>
                                        </div>
                                        <div className="p-6 bg-emerald-500/5 rounded-3xl border border-emerald-500/10">
                                            <span className="text-[10px] font-black text-emerald-400/60 uppercase tracking-widest block mb-2">Custo Final</span>
                                            <span className="text-xl font-mono font-bold text-emerald-400">{formatCurrency(sim.totalPayment)}</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        )}
      </div>
    </div>
  );
};

const IndicatorsView: React.FC = () => {
    const [period, setPeriod] = useState<'1D' | '1Y' | '5Y'>('1Y');
    const [loading, setLoading] = useState(true);
    const [macroData, setMacroData] = useState<any>(null);

    const fetchMacroIndicators = async () => {
        setLoading(true);
        try {
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
            // Prompt otimizado para velocidade extrema e dados de histórico real
            const prompt = `FAST MACRO SYNC: Current values & 6 months real historical series for: Selic, IPCA (12m), USD/BRL, IBOV, S&P 500. 
            Return JSON ONLY: {
              "Selic": {"v": "11,25%", "t": "neutral", "b": 11.25, "h": [11.25, 11.25, 10.75, 10.5, 10.5, 11.25]},
              "IPCA": {"v": "4,62%", "t": "up", "b": 4.62, "h": [4.2, 4.3, 4.4, 4.5, 4.6, 4.62]},
              "Dolar": {"v": "R$ 5,82", "t": "up", "b": 5.82, "h": [5.4, 5.5, 5.6, 5.7, 5.8, 5.82]},
              "Ibovespa": {"v": "127.500", "t": "down", "b": 127500, "h": [128000, 126000, 129000, 131000, 128000, 127500]},
              "SP500": {"v": "5.920", "t": "up", "b": 5920, "h": [5600, 5700, 5800, 5850, 5900, 5920]}
            }`;
            
            const response = await ai.models.generateContent({
                model: 'gemini-3-flash-preview',
                contents: prompt,
                config: { 
                    tools: [{ googleSearch: {} }],
                    temperature: 0,
                    thinkingConfig: { thinkingBudget: 0 } // Velocidade máxima
                }
            });

            const jsonMatch = response.text.match(/\{[\s\S]*\}/);
            if (jsonMatch) {
                setMacroData(JSON.parse(jsonMatch[0]));
            }
        } catch (e) {
            console.error("Macro API Speed Error", e);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchMacroIndicators();
    }, []);
    
    const indicatorsBase = [
        { key: 'Selic', name: 'Selic', icon: Landmark, color: '#a855f7' },
        { key: 'IPCA', name: 'IPCA (12M)', icon: Percent, color: '#ef4444' },
        { key: 'Dolar', name: 'Dólar (BRL)', icon: Globe, color: '#eab308' },
        { key: 'Ibovespa', name: 'Ibovespa', icon: LineChart, color: '#3b82f6' },
        { key: 'SP500', name: 'S&P 500', icon: LineChart, color: '#10b981' },
    ];

    const getTimelinePoints = (data: number[]) => {
        if (!data || data.length === 0) return "0,0";
        const min = Math.min(...data);
        const max = Math.max(...data);
        const range = max - min || 1;
        return data.map((v, i) => `${(i/(data.length-1))*100},${45 - ((v - min) / range) * 40}`).join(' ');
    };

    return (
        <div className="w-full h-full p-12 pt-28 flex flex-col gap-10">
            <div className="flex justify-between items-center">
                <div className="flex items-center gap-5">
                    <Activity className={`w-12 h-12 ${loading ? 'animate-pulse text-gray-500' : 'text-blue-500'}`} />
                    <div>
                        <h2 className="text-4xl font-black text-white tracking-tighter">Indicadores Macro</h2>
                        <p className="text-gray-500 text-sm mt-1 uppercase font-bold tracking-widest">
                            {loading ? 'Sincronização Flash via IA Real-Time...' : 'Vigilância Econômica de Alta Performance'}
                        </p>
                    </div>
                </div>
                <div className="flex gap-4 items-center">
                    <button 
                        onClick={fetchMacroIndicators}
                        className="p-2 bg-gray-900 border border-white/5 rounded-xl text-gray-400 hover:text-white transition-colors"
                        title="Forçar Atualização"
                    >
                        <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
                    </button>
                    <div className="flex gap-2 bg-gray-900 p-1.5 rounded-2xl border border-white/5">
                        {['1D', '1Y', '5Y'].map(p => (
                            <button key={p} onClick={() => setPeriod(p as any)} className={`px-6 py-2 rounded-xl text-xs font-black transition-all ${period === p ? 'bg-white text-gray-900 shadow-xl' : 'text-gray-500 hover:text-white'}`}>
                                {p}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-5 gap-8 flex-1">
                {indicatorsBase.map((ind, i) => {
                    const live = macroData ? macroData[ind.key] : null;
                    const value = live ? (live.v || live.value) : '---';
                    const trend = live ? (live.t || live.trend) : 'neutral';
                    const history = live ? (live.h || []) : [];
                    
                    return (
                        <div key={i} className={`bg-gray-900/60 border border-white/5 p-10 rounded-[3rem] flex flex-col justify-between group hover:border-gray-700 transition-all ${loading ? 'opacity-50' : 'opacity-100'}`}>
                            <div>
                                <div className="w-20 h-20 rounded-[2rem] bg-white/5 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                                    <ind.icon className="w-10 h-10" style={{ color: ind.color }} />
                                </div>
                                <h3 className="text-xs font-black text-gray-500 uppercase tracking-widest">{ind.name}</h3>
                                <p className="text-3xl font-black text-white mt-4 tracking-tighter truncate">{value}</p>
                            </div>
                            <div className="mt-10 pt-10 border-t border-white/5">
                                <svg viewBox="0 0 100 50" className="w-full h-16 overflow-visible">
                                    <polyline points={getTimelinePoints(history)} fill="none" stroke={ind.color} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                                </svg>
                                <div className="flex justify-between items-center mt-4">
                                    <span className={`text-[9px] font-black uppercase tracking-widest ${trend === 'up' ? 'text-red-400' : trend === 'down' ? 'text-emerald-400' : 'text-gray-500'}`}>
                                        Status: {trend === 'up' ? 'Alta' : trend === 'down' ? 'Baixa' : 'Estável'}
                                    </span>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}

const LiveNewsTerminal: React.FC = () => {
    const [news, setNews] = useState<any[]>([]);
    const [trends, setTrends] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchLiveNews = async () => {
        setLoading(true);
        try {
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
            const prompt = `FAST NEWS: Current financial headlines for B3, NYSE, BNDES. 
            Also find 5 finance trends on X/Twitter. 
            JSON ONLY: {"news": [{"title":"...", "source":"...", "content":"...", "time":"..."}], "trends": ["#topic1", ...]}`;
            
            const response = await ai.models.generateContent({
                model: 'gemini-3-flash-preview',
                contents: prompt,
                config: { 
                    tools: [{ googleSearch: {} }],
                    temperature: 0,
                    thinkingConfig: { thinkingBudget: 0 }
                }
            });
            const jsonMatch = response.text.match(/\{[\s\S]*\}/);
            if (jsonMatch) {
                const data = JSON.parse(jsonMatch[0]);
                setNews(data.news || []);
                setTrends(data.trends || []);
            }
        } catch (e) { console.error("News Speed Error", e); } finally { setLoading(false); }
    };

    useEffect(() => { fetchLiveNews(); }, []);

    return (
        <div className="w-full h-full p-12 pt-28 relative z-10 flex gap-10 overflow-hidden">
            <div className="flex-1 flex flex-col gap-8">
                <div className="flex items-center gap-5">
                    <Radio className="w-12 h-12 text-blue-500 animate-pulse" />
                    <div>
                        <h2 className="text-4xl font-black text-white tracking-tighter">Live News Terminal</h2>
                        <p className="text-xs font-black text-gray-500 uppercase tracking-[0.4em]">Real-time Market Sync</p>
                    </div>
                </div>

                {loading ? (
                    <div className="flex-1 flex items-center justify-center opacity-30"><RefreshCw className="w-16 h-16 animate-spin" /></div>
                ) : (
                    <div className="flex-1 overflow-y-auto pr-4 scrollbar-thin scrollbar-thumb-gray-800 grid grid-cols-2 gap-8">
                        {news.map((item: any, idx: number) => (
                            <div key={idx} className="bg-gray-900/40 border border-white/5 p-8 rounded-[2.5rem] flex flex-col justify-between h-[300px]">
                                <div>
                                    <span className="text-[10px] font-black text-blue-400 uppercase tracking-widest mb-4 block">{item.source}</span>
                                    <h3 className="text-2xl font-bold text-gray-100 leading-tight">{item.title}</h3>
                                    <p className="text-sm text-gray-500 mt-4 line-clamp-3">{item.content}</p>
                                </div>
                                <div className="mt-6 flex justify-between items-center pt-4 border-t border-white/5">
                                    <span className="text-[10px] font-mono text-gray-600">{item.time}</span>
                                    <ExternalLink className="w-4 h-4 text-blue-500" />
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            <div className="w-[350px] flex flex-col gap-6">
                <div className="bg-sky-900/10 border border-sky-500/20 rounded-[2.5rem] p-8">
                    <Twitter className="w-8 h-8 text-sky-400 mb-6" />
                    <div className="space-y-6">
                        {trends.map((t, i) => {
                            const trendText = typeof t === 'string' ? t : (t?.trend || t?.name || String(t || ''));
                            return (
                                <p key={i} className="text-lg font-bold text-gray-300">#{trendText.replace('#','')}</p>
                            );
                        })}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default UltrawideDashboard;
