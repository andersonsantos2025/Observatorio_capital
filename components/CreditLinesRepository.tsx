import React, { useState } from 'react';
import { CreditLineOption, CompanySize, CreditPurpose } from '../types';
import { Plus, Edit2, Trash2, Check, X, Search, Filter, Sparkles, Loader2, FileText } from 'lucide-react';
import { parseCreditLinesWithGemini } from '../services/geminiService';

interface Props {
  creditLines: CreditLineOption[];
  onUpdate: (lines: CreditLineOption[]) => void;
}

export const CreditLinesRepository: React.FC<Props> = ({ creditLines, onUpdate }) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<Partial<CreditLineOption>>({});
  const [searchTerm, setSearchTerm] = useState('');
  const [filterSize, setFilterSize] = useState<CompanySize | 'ALL'>('ALL');
  const [isImporting, setIsImporting] = useState(false);
  const [importText, setImportText] = useState('');
  const [showImportArea, setShowImportArea] = useState(false);

  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const handleAdd = () => {
    const id = Math.random().toString(36).substring(2, 11);
    const newLine: CreditLineOption = {
      id,
      title: 'Nova Linha de Crédito',
      description: 'Descrição da linha...',
      rateAnnualEstimate: 0.15,
      maxMonths: 48,
      gracePeriod: 0,
      applicableSizes: [CompanySize.MICRO, CompanySize.EPP],
      applicablePurposes: [CreditPurpose.CAPITAL_GIRO],
      alwaysShow: false,
      publishSimulation: true
    };
    onUpdate([newLine, ...creditLines]);
    setEditingId(id);
    setEditForm(newLine);
    setConfirmDeleteId(null);
  };

  const handleEdit = (line: CreditLineOption) => {
    setEditingId(line.id);
    setEditForm(line);
    setConfirmDeleteId(null);
  };

  const handleSave = () => {
    if (!editingId) return;
    const updated = creditLines.map(l => l.id === editingId ? { ...l, ...editForm } as CreditLineOption : l);
    onUpdate(updated);
    setEditingId(null);
  };

  const handleDelete = (id: string) => {
    const updatedLines = creditLines.filter(line => String(line.id) !== String(id));
    onUpdate(updatedLines);
    setConfirmDeleteId(null);
  };

  const handleAutoImport = async () => {
    if (!importText.trim()) return;
    setIsImporting(true);
    try {
      const parsedLines = await parseCreditLinesWithGemini(importText);
      
      // Normalization Map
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

      const newLines: CreditLineOption[] = parsedLines.map(line => ({
        ...line,
        id: Math.random().toString(36).substring(2, 11),
        publishSimulation: true,
        applicableSizes: (line.applicableSizes || []).map((s: string) => sizeMap[s] || s),
        applicablePurposes: (line.applicablePurposes || []).map((p: string) => purposeMap[p] || p),
      }));

      onUpdate([...newLines, ...creditLines]);
      setImportText('');
      setShowImportArea(false);
      alert(`${newLines.length} linha(s) adicionada(s) com sucesso!`);
    } catch (error) {
      console.error(error);
      alert('Erro ao processar as linhas. Verifique o texto e tente novamente.');
    } finally {
      setIsImporting(false);
    }
  };

  const toggleSize = (size: CompanySize) => {
    const current = editForm.applicableSizes || [];
    if (current.includes(size)) {
      setEditForm({ ...editForm, applicableSizes: current.filter(s => s !== size) });
    } else {
      setEditForm({ ...editForm, applicableSizes: [...current, size] });
    }
  };

  const togglePurpose = (purpose: CreditPurpose) => {
    const current = editForm.applicablePurposes || [];
    if (current.includes(purpose)) {
      setEditForm({ ...editForm, applicablePurposes: current.filter(p => p !== purpose) });
    } else {
      setEditForm({ ...editForm, applicablePurposes: [...current, purpose] });
    }
  };

  const filteredLines = creditLines.filter(l => {
    const searchLower = searchTerm.toLowerCase().trim();
    if (!searchLower) return filterSize === 'ALL' || (l.applicableSizes || []).includes(filterSize as CompanySize);

    const matchesSearch = 
      (l.title || '').toLowerCase().includes(searchLower) || 
      (l.description || '').toLowerCase().includes(searchLower) ||
      (l.applicablePurposes || []).some(p => p.toLowerCase().includes(searchLower)) ||
      (l.applicableSizes || []).some(s => s.toLowerCase().includes(searchLower));

    const matchesSize = filterSize === 'ALL' || (l.applicableSizes || []).includes(filterSize as CompanySize);
    return matchesSearch && matchesSize;
  });

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden flex flex-col h-full">
      {/* Header Repository */}
      <div className="p-4 border-b border-gray-100 bg-gray-50 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-gray-900">Repositório de Linhas</h2>
          <p className="text-xs text-gray-500">Gerencie as linhas de fomento utilizadas nas análises</p>
        </div>
        <div className="flex items-center gap-2">
          <button 
            type="button"
            onClick={() => setShowImportArea(!showImportArea)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${showImportArea ? 'bg-purple-100 text-purple-700' : 'bg-white border border-gray-200 text-gray-700 hover:bg-gray-50'}`}
          >
            <Sparkles className="w-4 h-4" />
            Importar com IA
          </button>
          <button 
            type="button"
            onClick={handleAdd}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
          >
            <Plus className="w-4 h-4" />
            Nova Linha
          </button>
        </div>
      </div>

      {/* Import Area */}
      {showImportArea && (
        <div className="p-4 bg-purple-50 border-b border-purple-100 animate-in slide-in-from-top duration-300">
          <div className="flex items-center gap-2 mb-3">
            <div className="bg-purple-600 p-1.5 rounded-lg">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-purple-900">Categorização Automática</h3>
              <p className="text-[10px] text-purple-600 uppercase font-black tracking-widest">Powered by Gemini AI</p>
            </div>
          </div>
          <textarea 
            className="w-full h-32 p-3 border border-purple-200 rounded-xl text-sm focus:ring-2 focus:ring-purple-500 outline-none bg-white mb-3"
            placeholder="Cole aqui o descritivo de uma ou mais linhas de crédito (ex: textos de sites, PDFs, editais)..."
            value={importText}
            onChange={(e) => setImportText(e.target.value)}
          />
          <div className="flex justify-end gap-2">
            <button 
              onClick={() => setShowImportArea(false)}
              className="px-4 py-2 text-sm text-purple-700 hover:bg-purple-100 rounded-lg transition-colors"
            >
              Cancelar
            </button>
            <button 
              onClick={handleAutoImport}
              disabled={isImporting || !importText.trim()}
              className="flex items-center gap-2 bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white px-6 py-2 rounded-lg text-sm font-bold transition-all shadow-lg shadow-purple-200"
            >
              {isImporting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Processando...
                </>
              ) : (
                <>
                  <FileText className="w-4 h-4" />
                  Categorizar e Adicionar
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="p-4 border-b border-gray-100 flex flex-col md:flex-row gap-4">
        <form 
          className="relative flex-1 flex items-center"
          onSubmit={(e) => {
            e.preventDefault();
            // The search is already reactive, but this handles the form submission
          }}
        >
          <button 
            type="submit"
            className="absolute left-3 p-1 hover:bg-gray-100 rounded-md transition-colors text-gray-400 hover:text-blue-600 z-10"
            title="Clique para buscar"
          >
            <Search className="w-4 h-4" />
          </button>
          <input 
            id="repo-search-input"
            type="text"
            placeholder="Buscar por título, descrição, finalidade ou porte..."
            className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </form>
        <div className="flex items-center gap-2 overflow-x-auto pb-2 md:pb-0">
          <Filter className="w-4 h-4 text-gray-400 shrink-0" />
          <select 
            className="text-sm border border-gray-200 rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
            value={filterSize}
            onChange={(e) => setFilterSize(e.target.value as any)}
          >
            <option value="ALL">Todos os Portes</option>
            {Object.values(CompanySize).map(size => (
              <option key={size} value={size}>{size}</option>
            ))}
          </select>
        </div>
      </div>

      {/* List */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {filteredLines.map(line => (
          <div 
            key={line.id} 
            className={`border rounded-xl p-4 transition-all ${editingId === line.id ? 'border-blue-500 ring-1 ring-blue-500 bg-blue-50/30' : 'border-gray-200 hover:border-gray-300 bg-white'}`}
          >
            {editingId === line.id ? (
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Título</label>
                    <input 
                      type="text"
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm"
                      value={editForm.title}
                      onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Taxa Estimada (a.a decimal)</label>
                    <input 
                      type="number"
                      step="0.001"
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm"
                      value={editForm.rateAnnualEstimate}
                      onChange={(e) => setEditForm({ ...editForm, rateAnnualEstimate: parseFloat(e.target.value) })}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Descrição (Markdown)</label>
                  <textarea 
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm h-24"
                    value={editForm.description}
                    onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                  />
                </div>

                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Prazo Max (Meses)</label>
                    <input 
                      type="number"
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm"
                      value={editForm.maxMonths}
                      onChange={(e) => setEditForm({ ...editForm, maxMonths: parseInt(e.target.value) })}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Carência (Meses)</label>
                    <input 
                      type="number"
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm"
                      value={editForm.gracePeriod}
                      onChange={(e) => setEditForm({ ...editForm, gracePeriod: parseInt(e.target.value) })}
                    />
                  </div>
                  <div className="flex items-center gap-2 pt-6">
                    <input 
                      type="checkbox"
                      id={`always-${line.id}`}
                      checked={editForm.alwaysShow}
                      onChange={(e) => setEditForm({ ...editForm, alwaysShow: e.target.checked })}
                      className="w-4 h-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
                    />
                    <label htmlFor={`always-${line.id}`} className="text-sm font-medium text-gray-700">Sempre mostrar</label>
                  </div>
                  <div className="flex items-center gap-2 pt-6">
                    <input 
                      type="checkbox"
                      id={`publish-${line.id}`}
                      checked={editForm.publishSimulation}
                      onChange={(e) => setEditForm({ ...editForm, publishSimulation: e.target.checked })}
                      className="w-4 h-4 text-green-600 rounded border-gray-300 focus:ring-green-500"
                    />
                    <label htmlFor={`publish-${line.id}`} className="text-sm font-medium text-gray-700">Publicar Simulação</label>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase mb-2">Portes Aplicáveis</label>
                  <div className="flex flex-wrap gap-2">
                    {Object.values(CompanySize).map(size => (
                      <button
                        key={size}
                        onClick={() => toggleSize(size)}
                        className={`px-3 py-1 rounded-full text-xs font-medium transition-all ${editForm.applicableSizes?.includes(size) ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
                      >
                        {size}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase mb-2">Finalidades Aplicáveis</label>
                  <div className="flex flex-wrap gap-2">
                    {Object.values(CreditPurpose).map(purpose => (
                      <button
                        key={purpose}
                        onClick={() => togglePurpose(purpose)}
                        className={`px-3 py-1 rounded-full text-xs font-medium transition-all ${editForm.applicablePurposes?.includes(purpose) ? 'bg-green-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
                      >
                        {purpose}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button 
                    type="button"
                    onClick={() => setEditingId(null)}
                    className="flex items-center gap-1 px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                  >
                    <X className="w-4 h-4 pointer-events-none" /> Cancelar
                  </button>
                  <button 
                    type="button"
                    onClick={handleSave}
                    className="flex items-center gap-1 px-3 py-1.5 text-sm bg-blue-600 text-white hover:bg-blue-700 rounded-lg transition-colors"
                  >
                    <Check className="w-4 h-4 pointer-events-none" /> Salvar Alterações
                  </button>
                </div>
              </div>
            ) : (
              <div>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-bold text-gray-900">{line.title}</h3>
                      {line.alwaysShow && (
                        <span className="bg-amber-100 text-amber-700 text-[10px] px-1.5 py-0.5 rounded font-bold uppercase tracking-wider">Sempre Mostrar</span>
                      )}
                      {line.publishSimulation && (
                        <span className="bg-green-100 text-green-700 text-[10px] px-1.5 py-0.5 rounded font-bold uppercase tracking-wider">Simulação Ativa</span>
                      )}
                    </div>
                    <p className="text-sm text-gray-600 line-clamp-2 mb-3">{line.description}</p>
                    
                    <div className="flex flex-wrap gap-4 text-xs text-gray-500 mb-3">
                      <div className="flex flex-col">
                        <span className="font-semibold text-gray-400 uppercase text-[9px]">Taxa</span>
                        <span className="text-gray-900">{(line.rateAnnualEstimate * 100).toFixed(2)}% a.a.</span>
                      </div>
                      <div className="flex flex-col">
                        <span className="font-semibold text-gray-400 uppercase text-[9px]">Prazo</span>
                        <span className="text-gray-900">{line.maxMonths} meses</span>
                      </div>
                      <div className="flex flex-col">
                        <span className="font-semibold text-gray-400 uppercase text-[9px]">Carência</span>
                        <span className="text-gray-900">{line.gracePeriod || 0} meses</span>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-1">
                      {line.applicableSizes.map(s => (
                        <span key={s} className="bg-gray-100 text-gray-600 px-2 py-0.5 rounded text-[10px] font-medium">{s}</span>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-col gap-2">
                    {confirmDeleteId === line.id ? (
                      <div className="flex flex-col gap-2 bg-red-50 p-2 rounded-lg border border-red-100 animate-in fade-in zoom-in duration-200">
                        <p className="text-[10px] font-bold text-red-600 uppercase text-center">Excluir?</p>
                        <div className="flex gap-1">
                          <button 
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="p-1.5 bg-white text-gray-500 hover:text-gray-700 rounded border border-gray-200 transition-all"
                            title="Cancelar"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                          <button 
                            type="button"
                            onClick={() => handleDelete(line.id)}
                            className="p-1.5 bg-red-600 text-white hover:bg-red-700 rounded transition-all"
                            title="Confirmar Exclusão"
                          >
                            <Check className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <button 
                          type="button"
                          onClick={() => handleEdit(line)}
                          className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all flex items-center justify-center"
                          title="Editar"
                        >
                          <Edit2 className="w-4 h-4 pointer-events-none" />
                        </button>
                        <button 
                          type="button"
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            setConfirmDeleteId(line.id);
                          }}
                          className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all flex items-center justify-center"
                          title="Excluir"
                        >
                          <Trash2 className="w-5 h-5 pointer-events-none" />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        ))}

        {filteredLines.length === 0 && (
          <div className="text-center py-12">
            <div className="bg-gray-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <Search className="w-8 h-8 text-gray-300" />
            </div>
            <h3 className="text-gray-900 font-medium">Nenhuma linha encontrada</h3>
            <p className="text-gray-500 text-sm">Tente ajustar seus filtros ou busca.</p>
          </div>
        )}
      </div>
    </div>
  );
};
