import React, { useState, useEffect, useRef } from 'react';
import { MapPin, ArrowUpRight, ArrowDownRight } from 'lucide-react';

export interface CompanyDetails {
    vol: string;
    min: string;
    max: string;
    cap: string;
    pl: string;
}

export interface Company {
    ticker: string;
    name: string;
    price: string;
    change: string;
    sector: string;
    city: string;
    details: CompanyDetails;
}

interface StockCardProps {
    company: Company;
}

const getSparklinePath = (isPositive: boolean) => {
    return isPositive 
        ? "M0,35 C30,30 60,35 70,20 S90,15 100,5 L120,2" 
        : "M0,5 C30,10 60,5 70,25 S90,20 100,30 L120,38";
};

const StockCard: React.FC<StockCardProps> = ({ company: comp }) => {
    const [flash, setFlash] = useState<boolean>(false);
    const prevPriceRef = useRef(comp.price);

    useEffect(() => {
        if (prevPriceRef.current !== comp.price) {
            setFlash(true);
            const timer = setTimeout(() => setFlash(false), 800);
            prevPriceRef.current = comp.price;
            return () => clearTimeout(timer);
        }
    }, [comp.price]);

    const isPositive = comp.change.includes('+');
    const isNegative = comp.change.includes('-');
    
    const trendColor = isPositive ? '#10b981' : isNegative ? '#ef4444' : '#9ca3af';
    
    const borderColor = isPositive ? 'border-emerald-500/50' : isNegative ? 'border-red-500/50' : 'border-gray-700';
    const shadowClass = isPositive ? 'hover:shadow-[0_0_20px_rgba(16,185,129,0.2)]' : isNegative ? 'hover:shadow-[0_0_20px_rgba(239,68,68,0.2)]' : '';

    return (
        <div className={`relative w-full h-full rounded-xl border ${borderColor} bg-gray-900/80 backdrop-blur-xl flex items-stretch overflow-hidden transition-all duration-300 group hover:scale-[1.02] hover:bg-gray-900 ${shadowClass} ${flash ? (isPositive ? 'bg-emerald-500/10' : 'bg-red-500/10') : ''}`}>
            
            <div className="w-[25%] relative p-2.5 flex flex-col justify-center border-r border-gray-800/50 bg-gradient-to-r from-gray-900 to-transparent">
                <div className={`absolute left-0 top-0 bottom-0 w-1 ${isPositive ? 'bg-emerald-500 shadow-[0_0_10px_#10b981]' : 'bg-red-500 shadow-[0_0_10px_#ef4444]'}`} />
                <h3 className="text-lg font-black text-white tracking-tighter truncate">{comp.ticker}</h3>
                <p className="text-[8px] font-bold text-gray-400 uppercase tracking-wider truncate mt-0.5">{comp.name}</p>
                <div className="mt-1.5 flex items-center gap-1 text-[8px] text-gray-500 font-mono truncate">
                    <MapPin className="w-2 h-2 text-blue-500 shrink-0" /> {comp.city}
                </div>
            </div>

            <div className="w-[30%] relative border-r border-gray-800/50 p-2.5 flex flex-col justify-center">
                <div className="flex flex-col mb-1">
                    <span className={`text-xl font-mono font-bold tracking-tight transition-colors duration-300 ${flash ? 'text-white scale-105' : 'text-gray-100'}`}>{comp.price}</span>
                    <span className={`text-[9px] font-bold px-1 py-0.5 rounded w-fit flex items-center ${isPositive ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'}`}>
                        {isPositive ? <ArrowUpRight className="w-2 h-2 mr-0.5" /> : <ArrowDownRight className="w-2 h-2 mr-0.5" />}
                        {comp.change}
                    </span>
                </div>
                
                <div className="h-6 w-full relative mt-1 opacity-80">
                    <svg viewBox="0 0 120 40" className="w-full h-full overflow-visible preserve-3d">
                        <path 
                            d={getSparklinePath(isPositive)}
                            fill="none" 
                            stroke={trendColor} 
                            strokeWidth="2"
                            strokeLinecap="round"
                            filter="url(#neon-glow)" 
                            vectorEffect="non-scaling-stroke"
                        />
                    </svg>
                </div>
            </div>

            <div className="flex-1 p-2.5 flex flex-col justify-center bg-gradient-to-l from-gray-900/50 to-transparent">
                <div className="grid grid-cols-2 gap-1.5">
                    <div className="bg-gray-800/30 rounded p-1 border border-gray-700/30">
                        <span className="block text-[7px] text-gray-500 uppercase font-bold">Vol.</span>
                        <span className="block text-[9px] font-mono text-blue-300">{comp.details.vol}</span>
                    </div>
                    <div className="bg-gray-800/30 rounded p-1 border border-gray-700/30">
                        <span className="block text-[7px] text-gray-500 uppercase font-bold">Cap</span>
                        <span className="block text-[9px] font-mono text-purple-300">{comp.details.cap}</span>
                    </div>
                    <div className="bg-gray-800/30 rounded p-1 border border-gray-700/30 col-span-2 flex justify-between items-center">
                        <span className="block text-[7px] text-gray-500 uppercase font-bold">P/L</span>
                        <span className="block text-[9px] font-mono text-yellow-300">{comp.details.pl}</span>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default StockCard;