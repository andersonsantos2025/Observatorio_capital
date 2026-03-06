
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { MapPin, Factory, Newspaper, ExternalLink, RefreshCw, Loader2, AlertCircle, TrendingUp } from 'lucide-react';
import { GoogleGenAI } from "@google/genai";
import StockCard, { Company } from './StockCard';
import IndexComparisonCard from './IndexComparisonCard';

interface NewsItem { id: number; title: string; source: string; time: string; url: string; }

const TICKERS = ['ATON3', 'BRFS3', 'CASN3', 'CLSC4', 'CTKA4', 'DOHL4', 'EGIE3', 'FIQE3', 'INTB3', 'MTSA4', 'PTBL3', 'RANI3', 'SHUL4', 'TUPY3', 'WEGE3'];

const INITIAL_COMPANIES: Company[] = [
    { ticker: 'ATON3', name: 'Altona', price: '14,80', change: '+0,00%', sector: 'Siderurgia', city: 'Blumenau', details: { vol: '50k', min: '14,60', max: '15,00', cap: '380M', pl: '---' } },
    { ticker: 'BRFS3', name: 'BRF', price: '14,20', change: '-0,50%', sector: 'Alimentos', city: 'Itajaí', details: { vol: '150M', min: '13,75', max: '14,50', cap: '24B', pl: '12,2' } },
    { ticker: 'CASN3', name: 'Casan', price: '13,80', change: '-0,15%', sector: 'Saneamento', city: 'Florianópolis', details: { vol: '5M', min: '13,60', max: '14,10', cap: '1,1B', pl: '8,9' } },
    { ticker: 'CLSC4', name: 'Celesc', price: '65,50', change: '+0,85%', sector: 'Energia', city: 'Florianópolis', details: { vol: '12M', min: '64,90', max: '66,00', cap: '2,7B', pl: '6,2' } },
    { ticker: 'CTKA4', name: 'Karsten', price: '4,10', change: '+0,00%', sector: 'Têxtil', city: 'Blumenau', details: { vol: '500k', min: '4,05', max: '4,15', cap: '1,7B', pl: '---' } },
    { ticker: 'DOHL4', name: 'Döhler', price: '4,90', change: '-0,20%', sector: 'Têxtil', city: 'Joinville', details: { vol: '200k', min: '4,85', max: '4,95', cap: '880M', pl: '---' } },
    { ticker: 'EGIE3', name: 'Engie', price: '41,15', change: '+0,30%', sector: 'Energia', city: 'Florianópolis', details: { vol: '85M', min: '40,90', max: '41,50', cap: '33B', pl: '10,8' } },
    { ticker: 'FIQE3', name: 'Unifique', price: '3,85', change: '+1,10%', sector: 'Telecomunicações', city: 'Timbó', details: { vol: '5M', min: '3,75', max: '3,95', cap: '1,4B', pl: '8,2' } },
    { ticker: 'INTB3', name: 'Intelbras', price: '22,30', change: '+2,10%', sector: 'Tecnologia', city: 'São José', details: { vol: '22M', min: '21,80', max: '22,50', cap: '7,1B', pl: '15,4' } },
    { ticker: 'MTSA4', name: 'Metisa', price: '36,50', change: '+0,15%', sector: 'Metalurgia', city: 'Timbó', details: { vol: '100k', min: '36,00', max: '37,00', cap: '1,4B', pl: '5,4' } },
    { ticker: 'PTBL3', name: 'Portobello', price: '6,15', change: '+0,45%', sector: 'Cerâmica', city: 'Tijucas', details: { vol: '3M', min: '6,05', max: '6,25', cap: '940M', pl: '12,1' } },
    { ticker: 'RANI3', name: 'Irani', price: '8,45', change: '+0,90%', sector: 'Papel', city: 'Joaçaba', details: { vol: '15M', min: '8,35', max: '8,55', cap: '2,1B', pl: '6,8' } },
    { ticker: 'SHUL4', name: 'Schulz', price: '11,25', change: '+0,10%', sector: 'Metalurgia', city: 'Joinville', details: { vol: '2M', min: '11,10', max: '11,40', cap: '3,8B', pl: '11,5' } },
    { ticker: 'TUPY3', name: 'Tupy', price: '26,10', change: '+1,40%', sector: 'Automotivo', city: 'Joinville', details: { vol: '18M', min: '25,50', max: '26,50', cap: '3,8B', pl: '7,5' } },
    { ticker: 'WEGE3', name: 'WEG', price: '38,50', change: '+1,20%', sector: 'Bens Industriais', city: 'Jaraguá do Sul', details: { vol: '325M', min: '37,80', max: '39,15', cap: '162B', pl: '31,5' } },
];

interface SantaCatarinaViewProps {
    setSharedCompanies?: (companies: Company[]) => void;
}

const SantaCatarinaView: React.FC<SantaCatarinaViewProps> = ({ setSharedCompanies }) => {
    const getInitialData = () => {
        const cached = localStorage.getItem('sc_market_data');
        if (cached) {
            try { return JSON.parse(cached); } catch (e) { return INITIAL_COMPANIES; }
        }
        return INITIAL_COMPANIES;
    };

    const [scCompanies, setScCompanies] = useState<Company[]>(getInitialData());
    const [lastSync, setLastSync] = useState<Date>(new Date());
    const [isSyncing, setIsSyncing] = useState(false);
    const [scNews, setScNews] = useState<NewsItem[]>([]);
    const [isLoadingNews, setIsLoadingNews] = useState(true);
    const [ibovChangeVal, setIbovChangeVal] = useState(0.42);
    
    // Ref para evitar loops de atualização
    const syncInProgress = useRef(false);

    const fetchB3Data = useCallback(async () => {
        if (syncInProgress.current) return;
        syncInProgress.current = true;
        setIsSyncing(true);
        
        try {
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
            // Prompt otimizado para extração de dados brutos e rápidos
            const prompt = `B3 FAST QUOTE: Get the latest stock prices and 1-day percentage change for these Brazilian (SC) tickers: ${TICKERS.join(', ')}. 
            IMPORTANT: Return ONLY a compact JSON array, no markdown blocks, no text.
            Format: [{"t":"TICKER","p":price_number,"c":"%change_string"}]`;
            
            const response = await ai.models.generateContent({
                model: 'gemini-3-flash-preview',
                contents: prompt,
                config: { 
                    tools: [{ googleSearch: {} }],
                    temperature: 0,
                    thinkingConfig: { thinkingBudget: 0 } // Desativa thinking para máxima velocidade
                }
            });

            const text = response.text || '';
            const jsonMatch = text.match(/\[[\s\S]*\]/);
            
            if (jsonMatch) {
                const data = JSON.parse(jsonMatch[0]);
                setScCompanies(prev => {
                    const updated = prev.map(comp => {
                        const found = data.find((d: any) => 
                            (d.t || d.ticker)?.toUpperCase() === comp.ticker.toUpperCase()
                        );
                        
                        if (!found) return comp;

                        const priceVal = typeof found.p === 'number' ? found.p : (typeof found.price === 'number' ? found.price : parseFloat(String(found.p || found.price || comp.price).replace(',', '.')));
                        const changeStr = found.c || found.change || comp.change;

                        return { 
                            ...comp, 
                            price: isNaN(priceVal) ? comp.price : priceVal.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }), 
                            change: changeStr 
                        };
                    });
                    localStorage.setItem('sc_market_data', JSON.stringify(updated));
                    if (setSharedCompanies) setSharedCompanies(updated);
                    return updated;
                });
                setLastSync(new Date());
            }
        } catch (err) {
            console.error("B3 API Sync Error (Speed Opt):", err);
        } finally {
            setIsSyncing(false);
            syncInProgress.current = false;
        }
    }, [setSharedCompanies]);

    const fetchRealNews = useCallback(async () => {
        setIsLoadingNews(true);
        try {
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
            const prompt = `Quick News: List 6 recent financial news about companies from Santa Catarina (WEG, Intelbras, Tupy, etc). 
            JSON ONLY: [{"id":1,"title":"text","source":"text","time":"text","url":"url"}]`;
            
            const response = await ai.models.generateContent({
                model: 'gemini-3-flash-preview',
                contents: prompt,
                config: { 
                    tools: [{ googleSearch: {} }],
                    temperature: 0,
                    thinkingConfig: { thinkingBudget: 0 }
                }
            });

            const jsonMatch = (response.text || '').match(/\[[\s\S]*\]/);
            if (jsonMatch) {
                setScNews(JSON.parse(jsonMatch[0]));
            }
        } catch (err) {
            console.error("News Fetch Error (Speed Opt):", err);
        } finally {
            setIsLoadingNews(false);
        }
    }, []);

    useEffect(() => {
        // Primeira carga imediata paralela
        fetchB3Data();
        fetchRealNews();
        
        // Intervalos de atualização (Cotações mais frequentes que notícias)
        const stockInterval = setInterval(fetchB3Data, 180000); // 3 minutos para cotações
        const newsInterval = setInterval(fetchRealNews, 600000); // 10 minutos para notícias
        
        return () => { 
            clearInterval(stockInterval); 
            clearInterval(newsInterval); 
        };
    }, [fetchB3Data, fetchRealNews]);

    // Animação de "live tick" suave para indicar que o sistema está operando
    useEffect(() => {
        const interval = setInterval(() => {
            setScCompanies(prev => {
                const updated = prev.map(comp => {
                    if (Math.random() > 0.05) return comp; // Apenas 5% de chance de micro-oscilação visual
                    const priceValue = parseFloat(String(comp.price).replace(/\./g, '').replace(',', '.'));
                    if (isNaN(priceValue)) return comp;
                    const newPrice = priceValue * (1 + (Math.random() * 0.0001 - 0.00005));
                    return { ...comp, price: newPrice.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) };
                });
                if (setSharedCompanies) setSharedCompanies(updated);
                return updated;
            });
        }, 5000);
        return () => clearInterval(interval);
    }, [setSharedCompanies]);

    const { scChangeFormatted, avgChange, spread } = React.useMemo(() => {
        const totalChange = scCompanies.reduce((acc, curr) => {
            const val = parseFloat(String(curr.change).replace(',', '.').replace('%', '').replace('+', '')) || 0;
            return acc + val;
        }, 0);
        const avg = totalChange / Math.max(scCompanies.length, 1);
        const spr = avg - ibovChangeVal;
        return {
            avgChange: avg,
            scChangeFormatted: (avg >= 0 ? '+' : '') + avg.toFixed(2).replace('.', ',') + '%',
            spread: spr
        };
    }, [scCompanies, ibovChangeVal]);

    return (
        <div className="w-full h-full p-8 pt-20 relative z-10 flex flex-col gap-6">
            <div className="flex-none flex justify-between items-end pb-4 border-b border-gray-800">
                <div>
                    <h2 className="text-3xl font-bold text-white flex items-center gap-3">
                        <MapPin className="w-8 h-8 text-blue-500" />
                        Santa Catarina Pulse
                    </h2>
                    <p className="text-gray-400 text-sm mt-2 font-light tracking-wide italic">Sincronização B3 de alta performance via IA.</p>
                </div>
                <div className="flex items-center gap-3">
                    {isSyncing && (
                        <div className="text-[10px] text-blue-400 flex items-center gap-2 bg-blue-400/10 px-3 py-1.5 rounded-full border border-blue-400/20 shadow-[0_0_10px_rgba(59,130,246,0.1)]">
                            <Loader2 className="w-3 h-3 animate-spin" /> Live Syncing...
                        </div>
                    )}
                    <button 
                        onClick={() => { fetchB3Data(); fetchRealNews(); }}
                        className="text-[10px] font-mono text-gray-500 flex items-center gap-2 bg-gray-900 hover:bg-gray-800 border border-gray-800 px-3 py-1.5 rounded-full transition-all"
                    >
                        {/* Fixed typo RefreshCcw to RefreshCw */}
                        <RefreshCw className={`w-3 h-3 ${isSyncing ? 'animate-spin' : ''}`} /> Sincronizado: {lastSync.toLocaleTimeString()}
                    </button>
                </div>
            </div>

            <div className="flex-1 min-h-0 flex gap-6">
                <div className="w-[82%] h-full flex flex-col gap-3">
                    <div className="flex justify-between items-center flex-none">
                        <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider flex items-center gap-2">
                            <Factory className="w-4 h-4 text-blue-400" /> Mercado de Capitais Regional
                        </h3>
                    </div>
                    
                    <div className="grid grid-cols-4 grid-rows-4 gap-4 h-full">
                        <IndexComparisonCard 
                            scChangeFormatted={scChangeFormatted}
                            avgChange={avgChange}
                            isScPositive={avgChange >= 0}
                            scIndexColor={avgChange >= 0 ? '#10b981' : '#ef4444'}
                            ibovChangeVal={ibovChangeVal}
                            isIbovPositive={ibovChangeVal >= 0}
                            spread={spread}
                        />
                        {scCompanies.map(comp => (
                            <StockCard key={comp.ticker} company={comp} />
                        ))}
                    </div>
                </div>

                <div className="w-[18%] flex flex-col gap-5">
                    <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider flex items-center gap-2">
                        <Newspaper className="w-4 h-4 text-blue-400" /> Últimas Notícias
                    </h3>
                    
                    <div className="flex-1 bg-gray-900/40 border border-white/5 rounded-2xl overflow-hidden flex flex-col relative">
                        {isLoadingNews ? (
                            <div className="flex-1 flex flex-col items-center justify-center gap-3 opacity-30">
                                <Loader2 className="w-6 h-6 animate-spin text-blue-500" />
                                <span className="text-[10px] uppercase font-bold tracking-widest text-gray-500">Fast News Fetch...</span>
                            </div>
                        ) : (
                            <div className="overflow-y-auto scrollbar-thin scrollbar-thumb-gray-800 p-4 space-y-3 h-full">
                                {scNews.length > 0 ? scNews.map((news) => (
                                    <div key={news.id} className="relative group">
                                        <a href={news.url} target="_blank" rel="noopener noreferrer" className="block bg-white/5 border border-white/5 p-3 rounded-xl hover:bg-white/10 hover:border-blue-500/30 transition-all">
                                            <div className="flex justify-between items-center mb-1">
                                                <span className="text-[9px] font-black text-blue-400 uppercase tracking-wider">{news.source}</span>
                                                <span className="text-[8px] text-gray-500 font-mono">{news.time}</span>
                                            </div>
                                            <h4 className="text-[11px] font-semibold text-gray-300 group-hover:text-white leading-tight line-clamp-2">{news.title}</h4>
                                        </a>
                                    </div>
                                )) : (
                                    <div className="p-4 text-center text-[10px] text-gray-500 uppercase font-bold">Nenhuma notícia relevante.</div>
                                )}
                            </div>
                        )}
                        <div className="p-3 bg-gray-950/50 border-t border-white/5 backdrop-blur-sm">
                            <a href="https://observatorio.fiesc.com.br/" target="_blank" rel="noopener noreferrer" className="w-full flex items-center justify-center gap-2 text-[10px] font-bold bg-blue-600/10 hover:bg-blue-600 hover:text-white text-blue-400 border border-blue-600/30 py-2 rounded-xl transition-all uppercase">Observatório FIESC <ExternalLink className="w-3 h-3" /></a>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default SantaCatarinaView;
