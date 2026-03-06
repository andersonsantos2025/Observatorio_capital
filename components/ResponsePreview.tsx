import React, { useState, useEffect, useRef } from 'react';
import { GenerationResult, SimulationData } from '../types';
import { refineTextWithGemini, sendChatMessage, ChatMessage, DEFAULT_INSTRUCTION } from '../services/geminiService';
import { Copy, Sparkles, Check, FileText, Loader2, Eye, FileJson, Building2, ExternalLink, BarChart3, Info, Settings, X, Save, Trash2, ChevronDown, MessageSquare, Send, Trash, Bot, User } from 'lucide-react';
import { formatCurrency, shortenName, LEGAL_DISCLAIMER } from '../constants';

interface ResponsePreviewProps {
  result: GenerationResult | null;
}

interface SavedPrompt {
  id: string;
  name: string;
  content: string;
}

const DEFAULT_PROMPTS: SavedPrompt[] = [
  { 
    id: 'default', 
    name: 'Padrão (Consultor Financeiro)', 
    content: DEFAULT_INSTRUCTION 
  },
  {
    id: 'sales',
    name: 'Foco em Vendas (Persuasivo)',
    content: `Atue como um especialista em vendas de crédito B2B.
Seu objetivo é tornar o texto mais persuasivo e comercial.
1. Destaque os benefícios de cada linha de crédito como oportunidades de crescimento.
2. Use uma linguagem mais direta e orientada para ação (Call to Action).
3. Mantenha os números exatos.
4. Finalize com uma frase de impacto sobre alavancagem financeira.`
  },
  {
    id: 'didactic',
    name: 'Didático (Explicativo)',
    content: `Atue como um professor de finanças para empresários.
Reescreva a análise para ser extremamente didática.
1. Explique brevemente termos técnicos (como Carência, Selic, Amortização) quando aparecerem.
2. Use analogias simples se necessário.
3. Mantenha o tom calmo e educativo.
4. Mantenha os dados numéricos inalterados.`
  }
];

export const ResponsePreview: React.FC<ResponsePreviewProps> = ({ result }) => {
  const [copied, setCopied] = useState(false);
  const [isPolishing, setIsPolishing] = useState(false);
  const [displayContent, setDisplayContent] = useState<string>('');
  const [activeTab, setActiveTab] = useState<'visual' | 'text' | 'compare' | 'chat'>('visual');
  const [selectedLines, setSelectedLines] = useState<string[]>([]);
  
  // Prompt Settings State
  const [promptInstruction, setPromptInstruction] = useState<string>(DEFAULT_INSTRUCTION);
  const [showSettings, setShowSettings] = useState(false);
  
  // Saved Prompts Library
  const [savedPrompts, setSavedPrompts] = useState<SavedPrompt[]>(DEFAULT_PROMPTS);
  const [newPromptName, setNewPromptName] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  // Chat State
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [isChatLoading, setIsChatLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Load persistence on mount
  useEffect(() => {
    const savedActive = localStorage.getItem('gemini_active_prompt');
    if (savedActive) setPromptInstruction(savedActive);

    const savedLibrary = localStorage.getItem('gemini_saved_prompts');
    if (savedLibrary) {
      try {
        const parsed = JSON.parse(savedLibrary);
        if (parsed.length > 0) setSavedPrompts(parsed);
      } catch (e) {
        console.error("Error loading saved prompts", e);
      }
    }

    const savedChat = localStorage.getItem('gemini_chat_history');
    if (savedChat) {
        try {
            setChatHistory(JSON.parse(savedChat));
        } catch (e) {
            console.error("Error loading chat history", e);
        }
    }
  }, []);

  // Persist active prompt automatically
  useEffect(() => {
    localStorage.setItem('gemini_active_prompt', promptInstruction);
  }, [promptInstruction]);

  // Persist library automatically
  useEffect(() => {
    localStorage.setItem('gemini_saved_prompts', JSON.stringify(savedPrompts));
  }, [savedPrompts]);

  // Persist Chat History
  useEffect(() => {
    localStorage.setItem('gemini_chat_history', JSON.stringify(chatHistory));
  }, [chatHistory]);

  // Scroll chat to bottom
  useEffect(() => {
      if (activeTab === 'chat') {
          chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
      }
  }, [chatHistory, activeTab]);

  // Update display content when result changes
  useEffect(() => {
    if (result) {
      setDisplayContent(result.fullText);
      if (result.simulations) {
        setSelectedLines(result.simulations.map(s => s.name));
      }
    }
  }, [result]);

  if (!result) {
    return (
      <div className="h-full flex flex-col items-center justify-center bg-gray-50 rounded-xl border-2 border-dashed border-gray-300 p-12 text-gray-400">
        <FileText className="w-16 h-16 mb-4 opacity-50" />
        <p className="text-lg font-medium">Preencha os dados e gere a análise para visualizar.</p>
      </div>
    );
  }

  const generateHtmlForClipboard = (data: GenerationResult): string => {
      // (HTML Generation Logic preserved from previous version)
      const fmt = (v: number) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(v);
      const headerStyle = "font-family: Arial, sans-serif; color: #1e3a8a; font-size: 18pt; font-weight: bold; margin-bottom: 10px;";
      const subHeaderStyle = "font-family: Arial, sans-serif; color: #1f2937; font-size: 14pt; font-weight: bold; margin-top: 20px; margin-bottom: 10px; border-bottom: 2px solid #e5e7eb; padding-bottom: 5px;";
      const paragraphStyle = "font-family: Arial, sans-serif; color: #374151; font-size: 11pt; line-height: 1.5; margin-bottom: 10px;";
      const boxStyle = "background-color: #f3f4f6; border: 1px solid #d1d5db; padding: 15px; margin-bottom: 15px; border-radius: 5px;";
      const tableStyle = "width: 100%; border-collapse: collapse; font-family: Arial, sans-serif; font-size: 10pt; margin-top: 10px;";
      const thStyle = "background-color: #f9fafb; border: 1px solid #d1d5db; padding: 8px; text-align: left; font-weight: bold;";
      const tdStyle = "border: 1px solid #d1d5db; padding: 8px;";
      const simBoxStyle = "background-color: #eff6ff; border: 1px solid #bfdbfe; padding: 10px; margin-top: 5px; font-size: 10pt; color: #1e3a8a;";

      let html = `<html><body>`;
      html += `<h1 style="${headerStyle}">Relatório de Análise de Crédito</h1>`;
      
      html += `<h2 style="${subHeaderStyle}">Análise de Perfil e Porte</h2>`;
      html += `<div style="${paragraphStyle}">${formatRawText(data.part1_porte).replace(/\n/g, '<br>')}</div>`;

      html += `<h2 style="${subHeaderStyle}">Capacidade de Crédito Estimada</h2>`;
      html += `<div style="${boxStyle}">
        <p style="margin:0;"><strong>Mínimo (3 meses):</strong> ${fmt(data.part2_simulador_data.min)}</p>
        <p style="margin:0;"><strong>Máximo (4 meses):</strong> ${fmt(data.part2_simulador_data.max)}</p>
      </div>`;

      html += `<h2 style="${subHeaderStyle}">Linhas de Crédito Sugeridas</h2>`;
      
      data.recommendations.forEach(rec => {
          html += `<h3 style="font-family: Arial, sans-serif; color: #2563eb; font-size: 12pt; margin-top: 15px;">${rec.purpose.toUpperCase()}</h3>`;
          rec.options.forEach(opt => {
              html += `<div style="margin-bottom: 20px;">`;
              html += `<strong style="font-size: 12pt; color: #111827;">${opt.title}</strong>`;
              html += `<div style="${paragraphStyle}">${renderDescriptionToHtml(opt.description)}</div>`;
              
              if (opt.simulation) {
                  const graceText = opt.simulation.gracePeriod && opt.simulation.gracePeriod > 0 ? `(${opt.simulation.gracePeriod} meses carência)` : '';
                  html += `<div style="${simBoxStyle}">
                    <strong>Simulação Estimada:</strong><br>
                    Valor: ${fmt(opt.simulation.principal)} | Prazo: ${opt.simulation.months}x ${graceText} | Parcela (Pós-carência): ${fmt(opt.simulation.monthlyPayment)} | Total: ${fmt(opt.simulation.totalPayment)}
                  </div>`;
              }
              html += `</div>`;
          });
      });

      if (data.simulations && data.simulations.length > 0) {
          html += `<h2 style="${subHeaderStyle}">Comparativo Financeiro</h2>`;
          html += `<table style="${tableStyle}">
            <thead><tr>
              <th style="${thStyle}">Linha</th>
              <th style="${thStyle}">Taxa (a.a)</th>
              <th style="${thStyle}">Prazo</th>
              <th style="${thStyle}">Parcela</th>
              <th style="${thStyle}">Total Final</th>
            </tr></thead>
            <tbody>`;
          
          data.simulations.forEach(sim => {
              const graceText = sim.gracePeriod ? `(${sim.gracePeriod} car.)` : '';
              html += `<tr>
                <td style="${tdStyle}">${sim.name}</td>
                <td style="${tdStyle}">${(sim.annualRate * 100).toFixed(2)}%</td>
                <td style="${tdStyle}">${sim.months}x ${graceText}</td>
                <td style="${tdStyle}">${fmt(sim.monthlyPayment)}</td>
                <td style="${tdStyle}">${fmt(sim.totalPayment)}</td>
              </tr>`;
          });
          html += `</tbody></table>`;
      }

      html += `<h2 style="${subHeaderStyle}">Garantias e Fundos</h2>`;
      html += `<div style="${paragraphStyle}">${renderDescriptionToHtml(data.part4_garantias)}</div>`;

      html += `<div style="margin-top: 20px; padding: 15px; border-left: 4px solid #3b82f6; background-color: #f8fafc; font-family: Arial, sans-serif; font-size: 10pt; color: #475569; font-style: italic;">
          ${LEGAL_DISCLAIMER}
      </div>`;

      if (data.moreInfo) {
        const parts = data.moreInfo.split(/(https?:\/\/[^\s]+)/g);
        html += `<div style="margin-top: 15px; margin-bottom: 15px; background-color: #eff6ff; padding: 10px; border: 1px solid #bfdbfe; color: #1e3a8a; font-family: Arial, sans-serif; font-size: 11pt;">`;
        parts.forEach(part => {
          if (part.match(/https?:\/\//)) {
            html += `<a href="${part}" style="color: #2563eb; font-weight: bold;">${part}</a>`;
          } else {
            html += part;
          }
        });
        html += `</div>`;
      }

      html += `<div style="margin-top: 30px; padding: 20px; background-color: #1e40af; color: white; text-align: center; font-family: Arial, sans-serif; border-radius: 5px;">
          <strong>Conte com o NAC!</strong><br>
          Desejamos muito sucesso na concretização dos seus projetos.
      </div>`;

      html += `</body></html>`;
      return html;
  };

  const handleCopy = () => {
    const htmlContent = generateHtmlForClipboard(result);
    const textContent = result.fullText;

    const htmlBlob = new Blob([htmlContent], { type: 'text/html' });
    const textBlob = new Blob([textContent], { type: 'text/plain' });

    try {
        const item = new ClipboardItem({
            'text/html': htmlBlob,
            'text/plain': textBlob
        });
        navigator.clipboard.write([item]).then(() => {
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        });
    } catch (err) {
        console.error("Clipboard API Error", err);
        navigator.clipboard.writeText(textContent);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    }
  };

  const handlePolish = async () => {
    setIsPolishing(true);
    const polished = await refineTextWithGemini(displayContent, promptInstruction);
    setDisplayContent(polished);
    setIsPolishing(false);
    setActiveTab('text');
  };

  const toggleLine = (name: string) => {
    if (selectedLines.includes(name)) {
      setSelectedLines(selectedLines.filter(l => l !== name));
    } else {
      setSelectedLines([...selectedLines, name]);
    }
  };

  const loadPrompt = (id: string) => {
    const p = savedPrompts.find(s => s.id === id);
    if (p) setPromptInstruction(p.content);
  };

  const saveCurrentPrompt = () => {
    if (!newPromptName.trim()) return;
    const newId = Date.now().toString();
    const newPrompt: SavedPrompt = {
        id: newId,
        name: newPromptName,
        content: promptInstruction
    };
    setSavedPrompts([...savedPrompts, newPrompt]);
    setNewPromptName('');
    setIsSaving(false);
  };

  const deletePrompt = (id: string) => {
    if (id === 'default') return; // Protect default
    setSavedPrompts(savedPrompts.filter(p => p.id !== id));
  };

  // Chat Functions
  const handleSendMessage = async () => {
    if (!chatInput.trim() || isChatLoading) return;

    const userMsg: ChatMessage = {
        id: Date.now().toString(),
        role: 'user',
        text: chatInput,
        timestamp: Date.now()
    };

    setChatHistory(prev => [...prev, userMsg]);
    setChatInput('');
    setIsChatLoading(true);

    const responseText = await sendChatMessage(chatHistory, userMsg.text, displayContent, promptInstruction);

    const aiMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        text: responseText,
        timestamp: Date.now()
    };

    setChatHistory(prev => [...prev, aiMsg]);
    setIsChatLoading(false);
  };

  const clearChat = () => {
      if (confirm('Tem certeza que deseja limpar todo o histórico da conversa?')) {
          setChatHistory([]);
      }
  };

  const filteredSimulations = result.simulations.filter(s => selectedLines.includes(s.name));

  return (
    <div className="bg-white rounded-xl shadow-lg border border-gray-100 flex flex-col h-full overflow-hidden">
      {/* HEADER BAR */}
      <div className="p-4 border-b border-gray-100 flex flex-wrap gap-4 justify-between items-center bg-gray-50 relative z-20">
        <div className="flex items-center gap-4">
          <h3 className="font-semibold text-gray-700 flex items-center gap-2">
            <FileText className="w-4 h-4" />
            Relatório de Crédito
          </h3>
          
          <div className="bg-gray-200 p-1 rounded-lg flex text-xs font-medium">
            <button
              onClick={() => setActiveTab('visual')}
              className={`px-3 py-1 rounded-md transition-all flex items-center gap-1 ${activeTab === 'visual' ? 'bg-white text-blue-700 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
            >
              <Eye className="w-3 h-3" /> Visual
            </button>
            <button
              onClick={() => setActiveTab('compare')}
              className={`px-3 py-1 rounded-md transition-all flex items-center gap-1 ${activeTab === 'compare' ? 'bg-white text-blue-700 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
            >
              <BarChart3 className="w-3 h-3" /> Comparador
            </button>
            <button
              onClick={() => setActiveTab('text')}
              className={`px-3 py-1 rounded-md transition-all flex items-center gap-1 ${activeTab === 'text' ? 'bg-white text-blue-700 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
            >
              <FileJson className="w-3 h-3" /> MarkDown
            </button>
             <button
              onClick={() => setActiveTab('chat')}
              className={`px-3 py-1 rounded-md transition-all flex items-center gap-1 ${activeTab === 'chat' ? 'bg-white text-blue-700 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
            >
              <MessageSquare className="w-3 h-3" /> Chat IA
            </button>
          </div>
        </div>

        <div className="flex gap-2 relative">
           {/* Prompt Settings Button */}
           <div className="relative">
              <button 
                  onClick={() => setShowSettings(!showSettings)}
                  className={`p-2 rounded-md transition-colors ${showSettings ? 'bg-blue-100 text-blue-700' : 'text-gray-500 hover:text-blue-600 hover:bg-gray-100'}`}
                  title="Meus Prompts & Configurações"
              >
                  <Settings className="w-4 h-4" />
              </button>

              {/* Prompt Settings Popup */}
              {showSettings && (
                  <div className="absolute top-full right-0 mt-2 z-50 w-[420px] bg-white rounded-xl shadow-2xl border border-gray-200 flex flex-col overflow-hidden animate-in fade-in slide-in-from-top-2">
                      <div className="p-4 bg-gray-50 border-b border-gray-200 flex justify-between items-center">
                          <h4 className="font-bold text-gray-800 text-sm flex items-center gap-2">
                            <Sparkles className="w-3 h-3 text-purple-500"/> Meus Prompts IA
                          </h4>
                          <button onClick={() => setShowSettings(false)} className="text-gray-400 hover:text-red-500">
                            <X className="w-4 h-4" />
                          </button>
                      </div>

                      <div className="p-4 flex flex-col gap-4">
                          {/* Library Selector */}
                          <div className="space-y-1">
                              <label className="text-[10px] font-bold text-gray-500 uppercase">Biblioteca de Prompts</label>
                              <div className="relative">
                                  <select 
                                      className="w-full text-sm bg-white border border-gray-300 text-gray-700 rounded-lg p-2.5 pr-8 appearance-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                      onChange={(e) => loadPrompt(e.target.value)}
                                      value=""
                                  >
                                      <option value="" disabled>Carregar prompt salvo...</option>
                                      {savedPrompts.map(p => (
                                          <option key={p.id} value={p.id}>{p.name}</option>
                                      ))}
                                  </select>
                                  <ChevronDown className="absolute right-3 top-3 w-4 h-4 text-gray-400 pointer-events-none" />
                              </div>
                              <div className="flex flex-wrap gap-2 mt-2">
                                  {savedPrompts.map(p => (
                                      <div key={p.id} className="flex items-center gap-1 bg-gray-100 px-2 py-1 rounded text-[10px] text-gray-600">
                                          <span>{p.name}</span>
                                          {p.id !== 'default' && (
                                              <button onClick={() => deletePrompt(p.id)} className="text-gray-400 hover:text-red-500">
                                                  <Trash2 className="w-3 h-3" />
                                              </button>
                                          )}
                                      </div>
                                  ))}
                              </div>
                          </div>

                          {/* Editor */}
                          <div className="space-y-1">
                              <label className="text-[10px] font-bold text-gray-500 uppercase">Editor Atual (Sistema)</label>
                              <textarea 
                                  value={promptInstruction}
                                  onChange={(e) => setPromptInstruction(e.target.value)}
                                  className="w-full h-40 text-xs p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none bg-white text-gray-700 leading-relaxed font-mono"
                                  placeholder="Escreva suas instruções para a IA..."
                              />
                          </div>

                          {/* Save Actions */}
                          <div className="flex items-center gap-2 pt-2 border-t border-gray-100">
                              {!isSaving ? (
                                  <>
                                      <button 
                                          onClick={() => setIsSaving(true)}
                                          className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-gray-100 text-gray-700 text-xs font-bold rounded-lg hover:bg-gray-200 transition-colors"
                                      >
                                          <Save className="w-3 h-3" /> Salvar este Prompt
                                      </button>
                                      <button 
                                          onClick={() => setPromptInstruction(DEFAULT_INSTRUCTION)}
                                          className="px-3 py-2 text-xs text-gray-400 hover:text-blue-600 underline"
                                      >
                                          Restaurar Padrão
                                      </button>
                                  </>
                              ) : (
                                  <div className="flex-1 flex gap-2 animate-in fade-in">
                                      <input 
                                          type="text" 
                                          placeholder="Nome do prompt (ex: Vendas)" 
                                          className="flex-1 text-xs px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                                          value={newPromptName}
                                          onChange={(e) => setNewPromptName(e.target.value)}
                                          autoFocus
                                      />
                                      <button 
                                          onClick={saveCurrentPrompt}
                                          className="px-3 py-2 bg-blue-600 text-white text-xs font-bold rounded-lg hover:bg-blue-700"
                                          disabled={!newPromptName}
                                      >
                                          Salvar
                                      </button>
                                      <button 
                                          onClick={() => setIsSaving(false)}
                                          className="px-3 py-2 text-gray-500 hover:bg-gray-100 rounded-lg"
                                      >
                                          <X className="w-4 h-4" />
                                      </button>
                                  </div>
                              )}
                          </div>
                      </div>
                  </div>
              )}
           </div>

           {/* Direct Polish Button */}
           <button
            onClick={handlePolish}
            disabled={isPolishing}
            className="hidden sm:flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-purple-700 bg-purple-50 hover:bg-purple-100 border border-purple-200 rounded-md transition-colors disabled:opacity-50"
            title="Refinar relatório atual sem abrir chat"
          >
            {isPolishing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            {isPolishing ? 'Refinando...' : 'Refinar Texto'}
          </button>
          
          <button
            onClick={handleCopy}
            className={`flex items-center gap-2 px-3 py-1.5 text-sm font-medium rounded-md transition-colors ${
              copied 
                ? 'bg-green-100 text-green-700 border border-green-200' 
                : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
            }`}
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            {copied ? 'Copiar Relatório' : 'Copiar Relatório'}
          </button>
        </div>
      </div>
      
      {/* CONTENT AREA */}
      <div className="flex-1 overflow-y-auto bg-gray-50/50 relative z-10">
        
        {/* VIEW: TEXT MODE */}
        {activeTab === 'text' && (
          <div className="p-6">
             <div className="prose prose-sm max-w-none text-gray-800 whitespace-pre-wrap font-sans bg-white p-6 rounded-lg border shadow-sm">
              {displayContent}
            </div>
          </div>
        )}

        {/* VIEW: CHAT MODE */}
        {activeTab === 'chat' && (
            <div className="flex flex-col h-full bg-white">
                <div className="flex-1 overflow-y-auto p-4 space-y-4">
                    {chatHistory.length === 0 && (
                        <div className="flex flex-col items-center justify-center h-full text-gray-400 opacity-60">
                            <MessageSquare className="w-12 h-12 mb-2" />
                            <p className="text-sm">Inicie uma conversa para refinar ou tirar dúvidas sobre o relatório.</p>
                            <p className="text-xs">Ex: "Resuma o texto", "Mude o tom para mais sério".</p>
                        </div>
                    )}
                    {chatHistory.map((msg) => (
                        <div key={msg.id} className={`flex w-full ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                            <div className={`flex gap-3 max-w-[80%] ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                                <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${msg.role === 'user' ? 'bg-blue-600' : 'bg-purple-600'}`}>
                                    {msg.role === 'user' ? <User className="w-5 h-5 text-white" /> : <Bot className="w-5 h-5 text-white" />}
                                </div>
                                <div className={`p-3 rounded-2xl text-sm leading-relaxed shadow-sm ${
                                    msg.role === 'user' 
                                        ? 'bg-blue-600 text-white rounded-tr-none' 
                                        : 'bg-gray-100 text-gray-800 rounded-tl-none border border-gray-200'
                                }`}>
                                    <div className="whitespace-pre-wrap">{msg.text}</div>
                                </div>
                            </div>
                        </div>
                    ))}
                    {isChatLoading && (
                         <div className="flex w-full justify-start">
                             <div className="flex gap-3 max-w-[80%]">
                                <div className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 bg-purple-600">
                                    <Bot className="w-5 h-5 text-white" />
                                </div>
                                <div className="bg-gray-100 p-3 rounded-2xl rounded-tl-none border border-gray-200 flex items-center">
                                    <Loader2 className="w-4 h-4 animate-spin text-gray-500" />
                                </div>
                             </div>
                         </div>
                    )}
                    <div ref={chatEndRef} />
                </div>
                
                {/* Chat Input */}
                <div className="p-4 bg-gray-50 border-t border-gray-200 flex items-center gap-2">
                    <button 
                        onClick={clearChat}
                        className="p-2 text-gray-400 hover:text-red-500 hover:bg-gray-200 rounded-full transition-colors"
                        title="Limpar Histórico"
                    >
                        <Trash className="w-5 h-5" />
                    </button>
                    <div className="flex-1 relative">
                        <input 
                            type="text" 
                            className="w-full pl-4 pr-12 py-3 rounded-full border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 shadow-sm"
                            placeholder="Digite sua mensagem para a IA..."
                            value={chatInput}
                            onChange={(e) => setChatInput(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                            disabled={isChatLoading}
                        />
                        <button 
                            onClick={handleSendMessage}
                            disabled={!chatInput.trim() || isChatLoading}
                            className="absolute right-2 top-1.5 p-1.5 bg-blue-600 text-white rounded-full hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
                        >
                            <Send className="w-4 h-4" />
                        </button>
                    </div>
                </div>
            </div>
        )}

        {/* VIEW: VISUAL MODE */}
        {activeTab === 'visual' && (
          <div className="p-6 space-y-8 max-w-4xl mx-auto">
            {/* 1. Header & Porte */}
            <SectionCard title="Análise de Perfil e Porte">
              <div className="text-gray-700 text-sm whitespace-pre-wrap leading-relaxed">
                {formatRawText(result.part1_porte)}
              </div>
            </SectionCard>

            {/* 2. Simulator Data Visual */}
            <SectionCard title="Capacidade de Crédito Estimada">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-blue-50 p-4 rounded-lg border border-blue-100">
                  <span className="text-xs font-semibold text-blue-600 uppercase tracking-wide">Mínimo (3 meses fat.)</span>
                  <div className="text-2xl font-bold text-blue-900 mt-1">
                    {formatCurrency(result.part2_simulador_data.min)}
                  </div>
                </div>
                <div className="bg-indigo-50 p-4 rounded-lg border border-indigo-100">
                   <span className="text-xs font-semibold text-indigo-600 uppercase tracking-wide">Máximo (4 meses fat.)</span>
                  <div className="text-2xl font-bold text-indigo-900 mt-1">
                    {formatCurrency(result.part2_simulador_data.max)}
                  </div>
                </div>
              </div>
              <p className="text-xs text-gray-500 mt-3">
                *Valores estimados com base nas práticas de mercado para análise de risco sobre faturamento declarado.
              </p>
            </SectionCard>

            {/* 3. Recommendations & Lines */}
            <div>
              <h4 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                <Building2 className="w-5 h-5 text-blue-600" />
                Linhas de Crédito Sugeridas
              </h4>
              <div className="space-y-6">
                {result.recommendations.map((rec, idx) => (
                  <div key={idx} className="space-y-4">
                    <div className="flex items-center gap-2">
                       <span className="px-3 py-1 bg-gray-200 text-gray-700 rounded-full text-xs font-bold uppercase">
                         {rec.purpose}
                       </span>
                    </div>
                    
                    <div className="grid gap-4">
                      {rec.options.map((opt, optIdx) => (
                        <div key={optIdx} className="bg-white rounded-lg border border-gray-200 shadow-sm hover:shadow-md transition-shadow p-5">
                          <h5 className="text-base font-bold text-blue-800 mb-2">{opt.title}</h5>
                          <div className="text-sm text-gray-600 mb-4 leading-relaxed">
                             {renderDescription(opt.description)}
                          </div>
                          
                          {/* Simulation Box */}
                          {opt.simulation && (
                            <div className="bg-gray-50 rounded border border-gray-100 p-3 text-sm">
                              <h6 className="text-xs font-bold text-gray-500 uppercase mb-2">Simulação Estimada</h6>
                              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                                <div>
                                  <span className="block text-xs text-gray-400">Valor</span>
                                  <span className="font-semibold text-gray-900">
                                    {formatCurrency(opt.simulation.principal)}
                                  </span>
                                </div>
                                <div>
                                  <span className="block text-xs text-gray-400">Prazo</span>
                                  <span className="font-semibold text-gray-900">
                                    {opt.simulation.months}x
                                    {opt.simulation.gracePeriod && opt.simulation.gracePeriod > 0 && (
                                      <span className="text-gray-500 font-normal ml-1 text-[10px] block sm:inline">
                                        ({opt.simulation.gracePeriod} car.)
                                      </span>
                                    )}
                                  </span>
                                </div>
                                <div>
                                  <span className="block text-xs text-gray-400">Parcela</span>
                                  <span className="font-semibold text-gray-900">
                                    {formatCurrency(opt.simulation.monthlyPayment)}
                                  </span>
                                </div>
                                <div>
                                  <span className="block text-xs text-gray-400">Total</span>
                                  <span className="font-semibold text-gray-900">
                                    {formatCurrency(opt.simulation.totalPayment)}
                                  </span>
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* 4. Garantias */}
            <SectionCard title="Garantias e Fundos">
               <div className="text-gray-700 text-sm whitespace-pre-wrap leading-relaxed">
                {renderDescription(result.part4_garantias)}
              </div>
            </SectionCard>

            {/* Legal Disclaimer */}
            <div className="bg-gray-50 border-l-4 border-blue-500 p-4 rounded-r-xl">
              <p className="text-xs text-gray-600 italic leading-relaxed">
                {LEGAL_DISCLAIMER}
              </p>
            </div>

            {/* More Info Link (Visual) */}
            {result.moreInfo && (
              <div className="bg-blue-50 border border-blue-100 p-4 rounded-xl flex items-center justify-center text-center gap-2">
                <ExternalLink className="w-4 h-4 text-blue-600" />
                <p className="text-blue-800 text-sm">
                  {result.moreInfo.split('https')[0]} 
                  <a href={`https${result.moreInfo.split('https')[1]}`} target="_blank" rel="noopener noreferrer" className="font-bold hover:underline">
                    Clique aqui para acessar o E-book NAC
                  </a>
                </p>
              </div>
            )}

             {/* Footer */}
             <div className="bg-blue-600 text-white p-6 rounded-xl text-center shadow-lg">
               <p className="font-medium text-lg mb-2">Conte com o NAC!</p>
               <p className="text-blue-100 text-sm opacity-90">
                 Desejamos muito sucesso na concretização dos seus projetos.
               </p>
             </div>
          </div>
        )}

        {/* VIEW: COMPARADOR */}
        {activeTab === 'compare' && (
          <div className="p-6 space-y-6 max-w-5xl mx-auto">
             
             {/* 1. Selector Grid */}
             <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                <h4 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                  <Check className="w-5 h-5 text-blue-600" />
                  Selecione as Linhas para Comparar
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                  {result.simulations.map((sim, idx) => {
                     const isSelected = selectedLines.includes(sim.name);
                     return (
                        <button 
                           key={idx}
                           onClick={() => toggleLine(sim.name)}
                           className={`flex items-center p-3 rounded-lg border text-left transition-all duration-200 ${
                              isSelected 
                                ? 'border-blue-500 bg-blue-50 ring-1 ring-blue-500' 
                                : 'border-gray-200 hover:border-blue-300 hover:bg-gray-50'
                           }`}
                        >
                           <div className={`w-4 h-4 rounded-full border flex items-center justify-center mr-3 ${
                              isSelected ? 'bg-blue-600 border-blue-600' : 'border-gray-300 bg-white'
                           }`}>
                              {isSelected && <Check className="w-3 h-3 text-white" />}
                           </div>
                           <div>
                              <p className={`text-sm font-semibold ${isSelected ? 'text-blue-800' : 'text-gray-700'}`}>
                                 {shortenName(sim.name)}
                              </p>
                              <p className="text-xs text-gray-500">
                                 Total: {formatCurrency(sim.totalPayment)}
                              </p>
                           </div>
                        </button>
                     )
                  })}
                </div>
             </div>

             {/* 2. Detailed Table */}
             {filteredSimulations.length > 0 && (
                <SectionCard title="Detalhamento Financeiro">
                  <div className="overflow-x-auto">
                   <table className="min-w-full text-sm text-left">
                     <thead className="bg-gray-50 text-gray-600 font-medium border-b">
                       <tr>
                         <th className="px-4 py-3">Linha</th>
                         <th className="px-4 py-3">Taxa (a.a)</th>
                         <th className="px-4 py-3">Prazo</th>
                         <th className="px-4 py-3">Carência</th>
                         <th className="px-4 py-3 text-right">Parcela (Amort.)</th>
                         <th className="px-4 py-3 text-right">Juros Totais</th>
                         <th className="px-4 py-3 text-right font-bold text-gray-900">Total Final</th>
                       </tr>
                     </thead>
                     <tbody className="divide-y divide-gray-100">
                       {filteredSimulations.map((sim, i) => (
                         <tr key={i} className="hover:bg-gray-50 transition-colors">
                           <td className="px-4 py-3 font-medium text-gray-800">{sim.name}</td>
                           <td className="px-4 py-3">{(sim.annualRate * 100).toFixed(2)}%</td>
                           <td className="px-4 py-3">{sim.months}x</td>
                           <td className="px-4 py-3">
                              {sim.gracePeriod && sim.gracePeriod > 0 ? `${sim.gracePeriod} meses` : '-'}
                           </td>
                           <td className="px-4 py-3 text-right font-medium text-blue-600">
                             {formatCurrency(sim.monthlyPayment)}
                           </td>
                           <td className="px-4 py-3 text-right text-red-500">
                             {formatCurrency(sim.totalInterest)}
                           </td>
                           <td className="px-4 py-3 text-right font-bold text-gray-900">
                              {formatCurrency(sim.totalPayment)}
                           </td>
                         </tr>
                       ))}
                     </tbody>
                   </table>
                 </div>
                </SectionCard>
             )}

             {/* 3. Advanced Chart */}
             {filteredSimulations.length > 0 && (
                <SectionCard title="Evolução do Custo ao Longo do Tempo">
                   <div className="h-96 w-full p-2">
                     <ComparisonChart simulations={filteredSimulations} />
                   </div>
                   <div className="mt-4 p-3 bg-yellow-50 text-yellow-800 text-xs rounded border border-yellow-100 flex items-start gap-2">
                      <Info className="w-4 h-4 mt-0.5" />
                      <p>
                         <strong>Interpretação:</strong> A inclinação da linha representa o valor pago mensalmente.
                         Linhas mais inclinadas indicam parcelas maiores.
                         Durante a carência (trecho inicial mais suave), paga-se apenas juros, resultando em um crescimento mais lento do custo total acumulado.
                         O ponto final da linha indica o custo total do financiamento.
                      </p>
                   </div>
                </SectionCard>
             )}

          </div>
        )}

      </div>
    </div>
  );
};

// --- Helper Components ---

export const SectionCard: React.FC<{ title: string; children: React.ReactNode; className?: string }> = ({ title, children, className }) => (
  <div className={`bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden ${className}`}>
    <div className="px-6 py-4 border-b border-gray-100 bg-gray-50/50">
      <h4 className="font-bold text-gray-800">{title}</h4>
    </div>
    <div className="p-6">
      {children}
    </div>
  </div>
);

// Helper to remove Markdown * and > for visual mode
const formatRawText = (text: string) => {
  return text.replace(/\*\*/g, '').replace(/^> /gm, '').replace(/\*/g, '•');
};

export const renderDescription = (text: string) => {
  const lines = text.split('\n');
  return (
    <ul className="space-y-2">
      {lines.map((line, i) => {
        const cleanLine = line.trim().replace(/^\*\s*/, '').replace(/^•\s*/, '');
        if (!cleanLine) return null;

        const parts = cleanLine.split(':');
        if (parts.length > 1 && parts[0].length < 40) {
            const label = parts[0];
            const content = parts.slice(1).join(':');
            const urlMatch = content.match(/(https?:\/\/[^\s]+)/g);
            return (
              <li key={i} className="flex flex-col sm:flex-row sm:gap-2">
                <span className="font-semibold text-gray-900 min-w-fit">{label}:</span>
                <span className="text-gray-600">
                  {urlMatch ? (
                    <a href={urlMatch[0]} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline break-all">
                      {content}
                    </a>
                  ) : content}
                </span>
              </li>
            );
        }
        return <li key={i}>{cleanLine}</li>;
      })}
    </ul>
  );
};

// Simple HTML renderer for copy function
const renderDescriptionToHtml = (text: string) => {
    return text.split('\n')
      .map(line => line.trim().replace(/^\*\s*/, '').replace(/^•\s*/, ''))
      .filter(l => l)
      .map(line => {
        if (line.includes(':')) {
           const [label, ...rest] = line.split(':');
           if (label.length < 40) return `<strong>${label}:</strong> ${rest.join(':')}<br>`;
        }
        return `${line}<br>`;
      }).join('');
}

// --- Custom SVG Chart Component (Polyline Implementation) ---
export const ComparisonChart: React.FC<{ simulations: SimulationData[], darkMode?: boolean }> = ({ simulations, darkMode = false }) => {
  const maxMonths = Math.max(...simulations.map(s => s.months), 12); // avoid 0
  const maxTotal = Math.max(...simulations.map(s => s.totalPayment), 100); // avoid 0
  
  // Dimensions
  const padding = 40;
  const width = 600; 
  const chartHeight = 300;
  const footerHeight = 60; // Space for Legend
  const height = chartHeight + footerHeight;
  
  const colors = ['#2563eb', '#16a34a', '#dc2626', '#9333ea', '#ea580c', '#0891b2', '#db2777', '#ca8a04'];
  const darkColors = ['#60a5fa', '#4ade80', '#f87171', '#c084fc', '#fb923c', '#22d3ee', '#f472b6', '#facc15'];

  const themeColors = darkMode ? darkColors : colors;
  const gridColor = darkMode ? '#374151' : '#f3f4f6';
  const axisColor = darkMode ? '#4b5563' : '#d1d5db';
  const textColor = darkMode ? '#9ca3af' : '#9ca3af';

  const xTicks = [];
  const step = Math.ceil(maxMonths / 6 / 6) * 6 || 6; // Smart step calculation
  for (let m = 0; m <= maxMonths + step; m += step) {
     xTicks.push(m);
  }

  // Y Ticks (5 steps)
  const yTicks = [0, 0.25, 0.5, 0.75, 1];

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-full overflow-visible font-sans text-xs">
      {/* Background Grid */}
      {yTicks.map((tick) => (
        <line 
          key={tick}
          x1={padding} 
          y1={chartHeight - padding - (tick * (chartHeight - 2*padding))} 
          x2={width} 
          y2={chartHeight - padding - (tick * (chartHeight - 2*padding))} 
          stroke={gridColor} 
          strokeWidth="1" 
        />
      ))}

      {/* Y Axis Labels */}
      {yTicks.map((tick) => (
        <text 
          key={tick}
          x={padding - 10} 
          y={chartHeight - padding - (tick * (chartHeight - 2*padding))} 
          textAnchor="end" 
          alignmentBaseline="middle"
          fill={textColor}
        >
          {formatCurrency(maxTotal * tick).replace('R$', '').trim()}
        </text>
      ))}

      {/* X Axis Labels (Months) */}
      {xTicks.map((month) => {
        const xPos = padding + ((month / maxMonths) * (width - padding));
        if (xPos > width) return null;
        return (
          <g key={month}>
             <text 
              x={xPos} 
              y={chartHeight - padding + 20} 
              textAnchor="middle" 
              fill={textColor}
            >
              {month}m
            </text>
            <line x1={xPos} y1={chartHeight-padding} x2={xPos} y2={chartHeight-padding+5} stroke={axisColor} />
          </g>
        );
      })}

      {/* Axes Lines */}
      <line x1={padding} y1={padding} x2={padding} y2={chartHeight - padding} stroke={axisColor} strokeWidth="1" />
      <line x1={padding} y1={chartHeight - padding} x2={width} y2={chartHeight - padding} stroke={axisColor} strokeWidth="1" />

      {/* Data Polylines */}
      {simulations.map((sim, idx) => {
        const color = themeColors[idx % themeColors.length];
        
        // Coordinates Calculation
        const getX = (m: number) => padding + ((m / maxMonths) * (width - padding));
        const getY = (v: number) => chartHeight - padding - ((v / maxTotal) * (chartHeight - 2*padding));

        // Points: Start (0,0) -> End Grace -> End Amortization
        // 1. Start
        const p0 = `${getX(0)},${getY(0)}`;
        
        // 2. End of Grace Period
        const graceMonths = sim.gracePeriod || 0;
        const graceCost = graceMonths * (sim.gracePeriodMonthlyPayment || 0);
        const p1 = `${getX(graceMonths)},${getY(graceCost)}`;

        // 3. End of Loan
        const p2 = `${getX(sim.months)},${getY(sim.totalPayment)}`;

        const points = `${p0} ${p1} ${p2}`;

        return (
          <g key={sim.name}>
            <polyline 
              points={points}
              fill="none"
              stroke={color} 
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="opacity-80 hover:opacity-100 transition-opacity"
            />
            {/* Dots at key points */}
            <circle cx={getX(graceMonths)} cy={getY(graceCost)} r="3" fill={darkMode ? '#1f2937' : 'white'} stroke={color} strokeWidth="2" />
            <circle cx={getX(sim.months)} cy={getY(sim.totalPayment)} r="4" fill={color} />
          </g>
        );
      })}
      
      {/* Legend Footer */}
      <g transform={`translate(${padding}, ${chartHeight + 20})`}>
          {simulations.map((sim, idx) => {
              const color = themeColors[idx % themeColors.length];
              const col = idx % 3;
              const row = Math.floor(idx / 3);
              const x = col * 180;
              const y = row * 20; 
              return (
                 <g key={sim.name} transform={`translate(${x}, ${y})`}>
                    <rect width="12" height="12" fill={color} rx="2" />
                    <text x="18" y="10" fill={textColor} fontWeight="500">{shortenName(sim.name)}</text>
                 </g>
              );
          })}
      </g>
    </svg>
  );
};