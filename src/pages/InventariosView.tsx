import React, { useState } from 'react';
import { 
  ClipboardList, 
  Plus, 
  Search, 
  Users, 
  CheckCircle2, 
  Clock, 
  FileSpreadsheet, 
  Play, 
  QrCode, 
  Sparkles, 
  ChevronRight,
  ShieldCheck,
  RotateCcw,
  AlertCircle,
  FileText,
  Lock,
  Database
} from 'lucide-react';
import { InventoryCount, User } from '../types/index';

interface InventariosViewProps {
  inventoryCounts: InventoryCount[];
  onStartConteo?: (sessionData?: any) => void;
  onAuditInventory?: (inventory: InventoryCount) => void;
  currentUser: User;
  allWarehousesApproved?: boolean;
  onOpenErpModal?: () => void;
  onApproveAllWarehouses?: () => void;
}

export const InventariosView: React.FC<InventariosViewProps> = ({ 
  inventoryCounts, 
  onStartConteo, 
  onAuditInventory,
  currentUser,
  allWarehousesApproved = false,
  onOpenErpModal,
  onApproveAllWarehouses
}) => {
  const [filterStatus, setFilterStatus] = useState<'all' | 'in_progress' | 'pending_audit' | 'recount_requested' | 'completed' | 'draft'>('all');
  const [searchTerm, setSearchTerm] = useState('');

  // Count items by status
  const pendingAuditCount = inventoryCounts.filter(i => i.status === 'pending_audit' || i.status === 'review_pending').length;
  const inProgressCount = inventoryCounts.filter(i => i.status === 'in_progress').length;
  const recountCount = inventoryCounts.filter(i => i.status === 'recount_requested').length;
  const completedCount = inventoryCounts.filter(i => i.status === 'completed' || i.status === 'approved').length;

  // Search and Filter Logic
  const filteredCounts = inventoryCounts.filter(inv => {
    const matchesSearch = 
      inv.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      inv.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      inv.warehouseName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      inv.assignedAuditors.some(a => a.toLowerCase().includes(searchTerm.toLowerCase()));

    if (!matchesSearch) return false;

    if (filterStatus === 'all') return true;
    if (filterStatus === 'in_progress') return inv.status === 'in_progress';
    if (filterStatus === 'pending_audit') return inv.status === 'pending_audit' || inv.status === 'review_pending';
    if (filterStatus === 'recount_requested') return inv.status === 'recount_requested';
    if (filterStatus === 'completed') return inv.status === 'completed' || inv.status === 'approved';
    if (filterStatus === 'draft') return inv.status === 'draft';

    return true;
  });

  return (
    <div className="space-y-6">
      {/* Top Banner Quick Summary */}
      <div className="p-6 rounded-3xl bg-white border border-slate-200 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded text-[10px] font-extrabold uppercase bg-indigo-100 text-indigo-700 tracking-wider">
              Módulo de Tomas Físicas & Auditoría
            </span>
            {pendingAuditCount > 0 && (
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-900 border border-amber-200 animate-pulse flex items-center gap-1">
                <Clock className="w-3 h-3" />
                {pendingAuditCount} Bodega(s) Pendiente(s) de Auditoría
              </span>
            )}
          </div>
          <h2 className="text-xl font-black text-slate-900">Gestión y Auditoría de Tomas Físicas</h2>
          <p className="text-xs text-slate-500 mt-1 max-w-2xl leading-relaxed">
            Ejecute conteos físicos con asistencia de voz, concilie diferencias ERP vs Auxiliar y firme aprobaciones digitales de inventario.
          </p>
        </div>

        <button 
          onClick={() => onStartConteo?.()}
          className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-500 hover:to-indigo-600 text-white font-bold text-xs shadow-md transition-all flex items-center gap-2 shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Crear Nueva Toma Física</span>
        </button>
      </div>

      {/* ERP Export Banner Section */}
      <div className={`p-6 rounded-3xl border shadow-md transition-all flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 ${
        allWarehousesApproved
          ? 'bg-gradient-to-r from-emerald-950 via-slate-900 to-indigo-950 border-emerald-500/50 text-white'
          : 'bg-white border-slate-200 text-slate-800'
      }`}>
        <div className="space-y-1.5 max-w-2xl">
          <div className="flex items-center gap-2">
            {allWarehousesApproved ? (
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                100% Bodegas Auditadas y Aprobadas
              </span>
            ) : (
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-amber-100 text-amber-900 border border-amber-200 flex items-center gap-1">
                <Lock className="w-3.5 h-3.5 text-amber-700" />
                Integración ERP Deshabilitada (En Espera de Aprobación)
              </span>
            )}
            <span className={`text-[10px] font-mono font-bold ${allWarehousesApproved ? 'text-indigo-200' : 'text-slate-400'}`}>
              Módulo ERP Sync
            </span>
          </div>

          <h3 className={`text-lg font-black ${allWarehousesApproved ? 'text-white' : 'text-slate-900'}`}>
            Generación y Exportación de Archivo Consolidador ERP
          </h3>

          <p className={`text-xs leading-relaxed ${allWarehousesApproved ? 'text-slate-300' : 'text-slate-500'}`}>
            {allWarehousesApproved
              ? 'Todas las bodegas del catálogo han sido conciliadas y aprobadas. Puede consultar la vista previa y descargar el archivo final en formatos Excel, CSV o JSON.'
              : 'Para habilitar la generación del archivo ERP, todas las bodegas en inventario deben tener sus conteos físicos aprobados y firmados por el Administrador.'
            }
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0 w-full lg:w-auto">
          {!allWarehousesApproved && onApproveAllWarehouses && (
            <button
              onClick={onApproveAllWarehouses}
              className="px-3.5 py-2.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-300 font-bold text-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-sm"
              title="Aprobar de inmediato todas las bodegas pendientes para probar la exportación ERP"
            >
              <ShieldCheck className="w-4 h-4 text-amber-700" />
              <span>Aprobar Todas las Bodegas</span>
            </button>
          )}

          <button
            onClick={() => {
              if (allWarehousesApproved && onOpenErpModal) {
                onOpenErpModal();
              }
            }}
            disabled={!allWarehousesApproved}
            className={`px-6 py-3 rounded-2xl font-black text-xs transition-all flex items-center justify-center gap-2.5 cursor-pointer ${
              allWarehousesApproved
                ? 'bg-gradient-to-r from-emerald-500 via-emerald-600 to-indigo-600 hover:from-emerald-400 hover:to-indigo-500 text-white shadow-xl hover:shadow-emerald-500/20 ring-2 ring-emerald-400/30'
                : 'bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed'
            }`}
          >
            {allWarehousesApproved ? (
              <>
                <Database className="w-4 h-4 text-emerald-200" />
                <span>Generar Archivo ERP</span>
                <Sparkles className="w-4 h-4 text-amber-300" />
              </>
            ) : (
              <>
                <Lock className="w-4 h-4 text-slate-400" />
                <span>Generar Archivo ERP (Bloqueado)</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Filter Tabs & Search */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 p-4 rounded-2xl bg-white border border-slate-200 shadow-sm">
        <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0">
          <button 
            onClick={() => setFilterStatus('all')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
              filterStatus === 'all' 
                ? 'bg-slate-900 text-white shadow-sm' 
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            Todas ({inventoryCounts.length})
          </button>

          <button 
            onClick={() => setFilterStatus('pending_audit')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
              filterStatus === 'pending_audit' 
                ? 'bg-indigo-600 text-white shadow-sm' 
                : 'text-indigo-700 bg-indigo-50/80 hover:bg-indigo-100'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Pendiente de Auditoría ({pendingAuditCount})</span>
          </button>

          <button 
            onClick={() => setFilterStatus('in_progress')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
              filterStatus === 'in_progress' 
                ? 'bg-slate-900 text-white shadow-sm' 
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            En Curso ({inProgressCount})
          </button>

          {recountCount > 0 && (
            <button 
              onClick={() => setFilterStatus('recount_requested')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
                filterStatus === 'recount_requested' 
                  ? 'bg-amber-600 text-white shadow-sm' 
                  : 'text-amber-800 bg-amber-50 hover:bg-amber-100'
              }`}
            >
              Reconteo Solicitado ({recountCount})
            </button>
          )}

          <button 
            onClick={() => setFilterStatus('completed')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
              filterStatus === 'completed' 
                ? 'bg-slate-900 text-white shadow-sm' 
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            Aprobadas ({completedCount})
          </button>
        </div>

        <div className="relative min-w-[240px]">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Buscar por código, bodega o auditor..."
            className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-4 py-2 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:bg-white transition-all"
          />
        </div>
      </div>

      {/* Inventory Count Cards Grid */}
      {filteredCounts.length === 0 ? (
        <div className="bg-white p-12 text-center rounded-3xl border border-slate-200 space-y-3">
          <div className="w-12 h-12 bg-slate-100 text-slate-400 rounded-2xl flex items-center justify-center mx-auto">
            <ClipboardList className="w-6 h-6" />
          </div>
          <h4 className="text-sm font-bold text-slate-700">No se encontraron tomas de inventario</h4>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            Intente cambiar el filtro de estado seleccionado o cree una nueva toma física.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredCounts.map((inv) => {
            const isPendingAudit = inv.status === 'pending_audit' || inv.status === 'review_pending';
            const isApproved = inv.status === 'approved' || inv.status === 'completed';
            const isRecount = inv.status === 'recount_requested';

            return (
              <div 
                key={inv.id} 
                className={`p-6 rounded-3xl bg-white border transition-all space-y-5 flex flex-col justify-between shadow-sm hover:shadow-md ${
                  isPendingAudit 
                    ? 'border-indigo-300 ring-2 ring-indigo-500/10' 
                    : 'border-slate-200'
                }`}
              >
                <div className="space-y-4">
                  {/* Card Header */}
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs font-mono font-bold text-indigo-700 bg-indigo-50 px-2.5 py-0.5 rounded border border-indigo-100">
                          {inv.code}
                        </span>
                        <span className="text-[10px] font-bold uppercase text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
                          {inv.type === 'full' ? 'Toma General' : inv.type === 'cyclical' ? 'Conteo Cíclico' : 'Conteo a Ciega'}
                        </span>
                      </div>
                      <h3 className="text-base font-bold text-slate-800 mt-2">{inv.title}</h3>
                      <p className="text-xs text-slate-500 mt-0.5">{inv.warehouseName} • Inicio: {inv.startDate}</p>
                    </div>

                    {/* Status Badges */}
                    {inv.status === 'in_progress' && (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase bg-indigo-100 text-indigo-800 shrink-0 border border-indigo-200">
                        <span className="w-2 h-2 rounded-full bg-indigo-600 animate-ping" />
                        En Curso
                      </span>
                    )}
                    {isPendingAudit && (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase bg-indigo-100 text-indigo-900 shrink-0 border border-indigo-300 shadow-sm animate-pulse">
                        <ShieldCheck className="w-3.5 h-3.5 text-indigo-600" />
                        Pendiente de Auditoría
                      </span>
                    )}
                    {isRecount && (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase bg-amber-100 text-amber-900 shrink-0 border border-amber-300">
                        <RotateCcw className="w-3.5 h-3.5 text-amber-700" />
                        Reconteo Solicitado
                      </span>
                    )}
                    {isApproved && (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase bg-emerald-100 text-emerald-800 shrink-0 border border-emerald-200">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                        Aprobado
                      </span>
                    )}
                    {inv.status === 'draft' && (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase bg-slate-100 text-slate-600 shrink-0">
                        Programado
                      </span>
                    )}
                  </div>

                  {/* Progress Box */}
                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-2">
                    <div className="flex justify-between items-center text-xs font-bold text-slate-700">
                      <span className="text-slate-500 font-medium">Avance de Conteo Físico</span>
                      <span className="text-indigo-600 font-bold">{inv.progressPercentage}%</span>
                    </div>
                    <div className="w-full h-2.5 bg-slate-200/80 rounded-full overflow-hidden">
                      <div 
                        className={`h-full rounded-full transition-all duration-500 ${
                          inv.progressPercentage === 100 ? 'bg-emerald-500' : 'bg-indigo-600'
                        }`}
                        style={{ width: `${inv.progressPercentage}%` }}
                      />
                    </div>
                    <div className="flex justify-between text-[11px] text-slate-500 pt-1">
                      <span>Conteos realizados: <strong className="text-slate-800">{inv.countedItems}</strong></span>
                      <span>Total catálogo: <strong className="text-slate-800">{inv.totalItems} SKUs</strong></span>
                    </div>
                  </div>

                  {/* Assigned Auditors / Auxiliar completed */}
                  <div className="flex items-center justify-between text-xs text-slate-600 pt-1">
                    <div className="flex items-center gap-2">
                      <Users className="w-4 h-4 text-indigo-600" />
                      <span className="text-slate-500">Auxiliar / Auditores:</span>
                      <span className="font-semibold text-slate-800">
                        {inv.completedByAuxiliar || inv.assignedAuditors.join(', ')}
                      </span>
                    </div>
                  </div>

                  {/* Recount instructions banner if recount requested */}
                  {isRecount && inv.recountReason && (
                    <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs space-y-0.5">
                      <p className="font-bold flex items-center gap-1.5">
                        <AlertCircle className="w-4 h-4 text-amber-700" />
                        Instrucción del Administrador:
                      </p>
                      <p className="text-[11px] font-medium text-amber-800">{inv.recountReason}</p>
                    </div>
                  )}

                  {/* Signature badge if approved */}
                  {inv.signature && (
                    <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs flex items-center justify-between">
                      <span className="font-bold flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        Firmado por {inv.signature.signedBy}
                      </span>
                      <span className="text-[10px] font-mono text-emerald-700">
                        {inv.signature.certificateHash}
                      </span>
                    </div>
                  )}
                </div>

                {/* Actions Toolbar */}
                <div className="flex items-center gap-2.5 pt-4 border-t border-slate-100 flex-wrap">
                  
                  {/* PROMINENT AUDIT BUTTON FOR ADMINISTRATOR WHEN PENDING AUDIT */}
                  {isPendingAudit && (
                    <button 
                      onClick={() => onAuditInventory?.(inv)}
                      className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-500 hover:to-indigo-600 text-white text-xs font-black transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <ShieldCheck className="w-4 h-4" />
                      <span>{currentUser.role === 'administrador' ? 'Auditar y Aprobar Toma' : 'Revisar Hoja de Auditoría'}</span>
                    </button>
                  )}

                  {/* Normal actions for other statuses */}
                  {!isPendingAudit && (
                    <>
                      <button 
                        onClick={() => onStartConteo?.(inv)}
                        className="flex-1 py-2 px-3 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <FileSpreadsheet className="w-3.5 h-3.5 text-indigo-600" />
                        <span>Planilla de Conteo</span>
                      </button>

                      {(inv.status === 'in_progress' || isRecount) && (
                        <button 
                          onClick={() => onStartConteo?.(inv)}
                          className="py-2 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 shadow-sm cursor-pointer"
                        >
                          <QrCode className="w-3.5 h-3.5" />
                          <span>{isRecount ? 'Ejecutar Reconteo' : 'Escaneo Móvil'}</span>
                        </button>
                      )}

                      {isApproved && (
                        <button 
                          onClick={() => onAuditInventory?.(inv)}
                          className="py-2 px-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer hover:bg-emerald-100"
                        >
                          <FileText className="w-3.5 h-3.5 text-emerald-700" />
                          <span>Ver Certificado de Auditoría</span>
                        </button>
                      )}

                      {inv.status === 'draft' && (
                        <button 
                          onClick={() => onStartConteo?.(inv)}
                          className="py-2 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <Play className="w-3.5 h-3.5" />
                          <span>Iniciar Conteo</span>
                        </button>
                      )}
                    </>
                  )}

                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
