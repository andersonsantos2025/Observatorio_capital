import React from 'react';
import { ArrowUpRight, ArrowDownRight, TrendingUp, Info } from 'lucide-react';

interface IndexComparisonCardProps {
    scChangeFormatted: string;
    avgChange: number;
    isScPositive: boolean;
    scIndexColor: string;
    ibovChangeVal: number;
    isIbovPositive: boolean;
    spread: number;
}

const IndexComparisonCard: React.FC<IndexComparisonCardProps> = ({
    scChangeFormatted,
    avgChange,
    isScPositive,
    scIndexColor,
    ibovChangeVal,
    isIbovPositive,
    spread,
}) => {
    // Cálculo do Delta (Spread) Histórico Fake para o gráfico
    const spreadPoints = Array.from({ length: 12 }, (_, i) => spread + (Math.random() * 0.4 - 0.2));
    const maxVal = Math.max(...spreadPoints, 0.5);
    const minVal = Math.min(...spreadPoints, -0.5);
    const range = maxVal - minVal;

    const getPoints = () => {
        return spreadPoints.map((val, i) => {
            const x = (i / (spreadPoints.length - 1)) * 200;
            const y = 25 - ((val - minVal) / range) * 20; // Normalizado em torno do meio
            return `${x},${y}`;
        }).join(' ');
    };

    const spreadFormatted = (spread >= 0 ? '+' : '') + spread.toFixed(2).replace('.', ',') + ' p.p.';

    return (
        <div className="col-span-1 relative w-full h-full rounded-xl border border-blue-500/30 bg-gray-950 flex flex-col items-stretch overflow-hidden transition-all duration-300 hover:shadow-[0_0_30px_rgba(59,130,246,0.15)] group p-3">
            
            <div className="flex flex-col mb-1.5">
                <h3 className="text-[9px] font-black text-blue-400 uppercase tracking-widest flex items-center justify-between">
                    Performance SC 
                    <span className="text-gray-600"><Info className="w-2.5 h-2.5" /></span>
                </h3>
                <div className="flex items-end justify-between mt-1">
                    <div className="text-xl font-mono font-bold text-white tracking-tighter">IBOVSC</div>
                    <span className={`text-[10px] font-bold flex items-center px-1.5 py-0.5 rounded ${isScPositive ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'}`}>
                        {isScPositive ? <ArrowUpRight className="w-2.5 h-2.5 mr-0.5" /> : <ArrowDownRight className="w-2.5 h-2.5 mr-0.5" />}
                        {scChangeFormatted}
                    </span>
                </div>
            </div>

            <div className="flex flex-col mb-3 pb-3 border-b border-gray-800/50">
                <h3 className="text-[9px] font-black text-gray-500 uppercase tracking-widest">Bench: IBOV</h3>
                <div className="flex items-end justify-between">
                    <div className="text-sm font-mono font-bold text-gray-500 tracking-tighter">Brasil</div>
                    <span className={`text-[9px] font-bold ${isIbovPositive ? 'text-gray-400' : 'text-gray-500'}`}>
                        {ibovChangeVal > 0 ? '+' : ''}{ibovChangeVal.toFixed(2).replace('.', ',')}%
                    </span>
                </div>
            </div>

            <div className="flex-1 flex flex-col justify-between pt-1">
                <div className="flex justify-between items-center mb-1 bg-blue-500/5 p-1.5 rounded-lg border border-blue-500/10">
                    <span className="text-[8px] text-blue-400 uppercase font-bold flex items-center gap-1">
                        <TrendingUp className="w-2.5 h-2.5" /> Alpha Regional
                    </span>
                    <span className={`text-[10px] font-mono font-bold ${spread >= 0 ? 'text-blue-300' : 'text-orange-300'}`}>
                        {spreadFormatted}
                    </span>
                </div>
                
                <div className="h-12 w-full relative mt-2">
                    <svg viewBox="0 0 200 40" className="w-full h-full overflow-visible">
                        {/* Linha Zero (Referência IBOV) */}
                        <line x1="0" y1="20" x2="200" y2="20" stroke="#374151" strokeWidth="1" strokeDasharray="3 2" />
                        
                        {/* Gráfico de Diferencial */}
                        <polyline 
                            points={getPoints()}
                            fill="none"
                            stroke={spread >= 0 ? "#3b82f6" : "#f97316"}
                            strokeWidth="2.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className="drop-shadow-[0_0_8px_rgba(59,130,246,0.5)]"
                        />
                        
                        {/* Indicador de Fim */}
                        <circle cx="200" cy={25 - ((spread - minVal) / range) * 20} r="3" fill={spread >= 0 ? "#3b82f6" : "#f97316"} className="animate-pulse" />
                    </svg>
                </div>
                <p className="text-[7px] text-gray-600 uppercase mt-1 text-center font-bold tracking-tighter">Diferencial SC vs Média Nacional (IBOV)</p>
            </div>
        </div>
    );
}

export default IndexComparisonCard;