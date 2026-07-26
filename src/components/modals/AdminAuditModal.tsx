import React, { useState, useRef } from 'react';
import { 
  X, 
  ShieldCheck, 
  CheckCircle2, 
  RotateCcw, 
  MessageSquare, 
  FileText, 
  AlertTriangle, 
  Check, 
  PenTool, 
  Clock, 
  User, 
  Award,
  Lock,
  Plus
} from 'lucide-react';
import { InventoryCount, AdminComment, AdminSignature, AuditItem } from '../../types/index';

interface AdminAuditModalProps {
  inventory: InventoryCount;
  onClose: () => void;
  onApprove: (inventoryId: string, signature: AdminSignature, comment?: string) => void;
  onRequestRecount: (inventoryId: string, reason: string) => void;
  onAddComment: (inventoryId: string, commentText: string) => void;
  currentUserRole: 'auxiliar' | 'administrador';
  currentUserName: string;
}

export const AdminAuditModal: React.FC<AdminAuditModalProps> = ({
  inventory,
  onClose,
  onApprove,
  onRequestRecount,
  onAddComment,
  currentUserRole,
  currentUserName
}) => {
  // Comment Input State
  const [commentText, setCommentText] = useState('');

  // Recount Modal State
  const [isRecountModalOpen, setIsRecountModalOpen] = useState(false);
  const [recountReasonInput, setRecountReasonInput] = useState(
    'Se detectaron diferencias significativas en el stock de lácteos y lubricantes. Se requiere reconteo físico urgente.'
  );

  // Signature Modal State
  const [isSignatureModalOpen, setIsSignatureModalOpen] = useState(false);
  const [signatureMode, setSignatureMode] = useState<'typed' | 'drawn'>('typed');
  const [typedName, setTypedName] = useState(currentUserName || 'Gonzalo Espinoza');
  const [signatureCanvasUrl, setSignatureCanvasUrl] = useState<string>('');
  
  // Canvas Ref for Drawn Signature
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);

  // Table items fallbacks if empty
  const items: AuditItem[] = inventory.auditItems || [
    {
      id: 'ai-1',
      sku: 'SKU-1020',
      name: 'Leche Entera UHT 1L (Caja 12 unidades)',
      unit: 'cajas',
      theoreticalStock: 9,
      physicalStock: 90,
      difference: 81,
      notes: 'Observación Auxiliar: Sobrestock verificado por recepción de pedido masivo especial.',
      status: 'discrepancy_high'
    },
    {
      id: 'ai-2',
      sku: 'SKU-LOG-3092',
      name: 'Filtro de Aire Alto Rendimiento Heavy-Duty',
      unit: 'Unidad',
      theoreticalStock: 350,
      physicalStock: 350,
      difference: 0,
      notes: 'Coincide 100% con ERP.',
      status: 'matched'
    },
    {
      id: 'ai-3',
      sku: 'SKU-LOG-5211',
      name: 'Pallet Plástico Reforzado 1200x1000mm High Deck',
      unit: 'Unidad',
      theoreticalStock: 180,
      physicalStock: 177,
      difference: -3,
      notes: 'Faltante de 3 unidades en rack B4.',
      status: 'discrepancy_low'
    }
  ];

  // Calculated Summary Metrics
  const totalErp = items.reduce((acc, curr) => acc + curr.theoreticalStock, 0);
  const totalAux = items.reduce((acc, curr) => acc + curr.physicalStock, 0);
  const totalDiff = totalAux - totalErp;
  const matchedCount = items.filter(i => i.difference === 0).length;

  // Handler to submit new comment
  const handleCommentSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!commentText.trim()) return;
    onAddComment(inventory.id, commentText.trim());
    setCommentText('');
  };

  // Handler to request recount
  const handleRecountSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!recountReasonInput.trim()) return;
    onRequestRecount(inventory.id, recountReasonInput.trim());
    setIsRecountModalOpen(false);
    onClose();
  };

  // Drawing Canvas Event Handlers
  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    setIsDrawing(true);
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;

    ctx.beginPath();
    ctx.moveTo(clientX - rect.left, clientY - rect.top);
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;

    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#1e1b4b';
    ctx.lineTo(clientX - rect.left, clientY - rect.top);
    ctx.stroke();
  };

  const stopDrawing = () => {
    setIsDrawing(false);
    if (canvasRef.current) {
      setSignatureCanvasUrl(canvasRef.current.toDataURL());
    }
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      setSignatureCanvasUrl('');
    }
  };

  // Final Signature & Approval Handler
  const handleFinalApprove = () => {
    const timeStr = new Date().toLocaleString('es-CL', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });

    const certHash = `SEC-AUD-${Math.random().toString(36).substring(2, 8).toUpperCase()}-${Date.now().toString().slice(-4)}`;

    const signatureObj: AdminSignature = {
      signedBy: typedName || currentUserName,
      signedAt: timeStr,
      role: 'Administrador de Bodega & Inventarios',
      signatureType: signatureMode,
      signatureData: signatureMode === 'drawn' ? signatureCanvasUrl || typedName : typedName,
      certificateHash: certHash
    };

    onApprove(inventory.id, signatureObj, commentText.trim() || undefined);
    setIsSignatureModalOpen(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-y-auto animate-fadeIn">
      <div className="bg-white border border-slate-200 w-full max-w-5xl rounded-3xl shadow-2xl overflow-hidden my-auto space-y-0 flex flex-col max-h-[92vh]">
        
        {/* 1. Modal Top Bar / Header */}
        <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 p-5 sm:p-6 border-b border-indigo-500/30 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3.5">
            <div className="p-3 bg-indigo-500/20 text-indigo-400 rounded-2xl border border-indigo-500/40 shrink-0">
              <ShieldCheck className="w-7 h-7" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs font-black font-mono text-indigo-300 bg-indigo-500/20 px-2.5 py-0.5 rounded border border-indigo-500/30">
                  {inventory.code}
                </span>
                <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${
                  inventory.status === 'approved' || inventory.status === 'completed'
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                    : inventory.status === 'recount_requested'
                    ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                    : 'bg-indigo-500/30 text-indigo-200 border border-indigo-400/50 animate-pulse'
                }`}>
                  {inventory.status === 'approved' || inventory.status === 'completed'
                    ? '✓ Aprobado por Administrador'
                    : inventory.status === 'recount_requested'
                    ? '⚠️ Reconteo Solicitado'
                    : '⏳ Pendiente de Auditoría'}
                </span>
              </div>
              <h2 className="text-lg sm:text-xl font-bold text-white mt-1">
                Auditoría y Conciliación: {inventory.warehouseName}
              </h2>
              <p className="text-xs text-slate-300 mt-0.5">
                Evaluación de diferencias entre Conteo ERP vs Conteo Físico Auxiliar.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="self-start sm:self-center p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* 2. Scrollable Content Body */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-6 flex-1 bg-slate-50">

          {/* Quick Info Bar & Summary KPI Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 text-xs">
            <div className="p-3.5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-1">
              <span className="text-[10px] uppercase font-bold text-slate-400">Finalizado Por Auxiliar</span>
              <p className="font-bold text-slate-800 truncate flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                {inventory.completedByAuxiliar || inventory.assignedAuditors.join(', ') || 'Mariana Reyes (Auxiliar)'}
              </p>
            </div>

            <div className="p-3.5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-1">
              <span className="text-[10px] uppercase font-bold text-slate-400">Total Conteo ERP</span>
              <p className="font-black text-slate-800 text-sm font-mono">
                {totalErp.toLocaleString()} <span className="text-xs font-normal text-slate-500">unidades</span>
              </p>
            </div>

            <div className="p-3.5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-1">
              <span className="text-[10px] uppercase font-bold text-slate-400">Total Conteo Auxiliar</span>
              <p className="font-black text-indigo-900 text-sm font-mono">
                {totalAux.toLocaleString()} <span className="text-xs font-normal text-slate-500">unidades</span>
              </p>
            </div>

            <div className={`p-3.5 rounded-2xl border shadow-sm space-y-1 ${
              totalDiff === 0 
                ? 'bg-emerald-50/80 border-emerald-200 text-emerald-900' 
                : totalDiff < 0 
                ? 'bg-rose-50/80 border-rose-200 text-rose-900' 
                : 'bg-amber-50/80 border-amber-200 text-amber-900'
            }`}>
              <span className="text-[10px] uppercase font-extrabold opacity-80">Diferencia Neta Global</span>
              <p className="font-black text-sm font-mono flex items-center gap-1">
                {totalDiff > 0 ? `+${totalDiff}` : totalDiff} unidades
              </p>
            </div>
          </div>

          {/* 3. MAIN TABLE: CONTEO ERP vs CONTEO AUXILIAR vs DIFERENCIA vs OBSERVACIONES */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden space-y-0">
            <div className="px-5 py-4 bg-slate-100/80 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-indigo-600" />
                <h3 className="text-xs font-black uppercase tracking-wider text-slate-800">
                  Planilla de Conciliación Física vs ERP
                </h3>
              </div>
              <span className="text-[11px] font-bold text-slate-500 bg-slate-200/80 px-2.5 py-0.5 rounded-full font-mono">
                {matchedCount} de {items.length} SKUs Conciliados Exactos
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-500 font-bold uppercase tracking-wider border-b border-slate-200 text-[10px]">
                  <tr>
                    <th className="py-3.5 px-4 min-w-[140px]">SKU / Código</th>
                    <th className="py-3.5 px-4 min-w-[180px]">Descripción Producto</th>
                    <th className="py-3.5 px-3 text-center">Unidad</th>
                    <th className="py-3.5 px-3 text-right bg-slate-100/50 text-slate-800 font-extrabold border-x border-slate-200/70">
                      Conteo ERP
                    </th>
                    <th className="py-3.5 px-3 text-right bg-indigo-50/70 text-indigo-950 font-extrabold border-r border-indigo-100">
                      Conteo Auxiliar
                    </th>
                    <th className="py-3.5 px-3 text-center min-w-[110px]">
                      Diferencia
                    </th>
                    <th className="py-3.5 px-4 min-w-[220px]">
                      Observaciones de Campo
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                  {items.map((item) => {
                    const isMatched = item.difference === 0;
                    const isSobrante = item.difference > 0;
                    const isFaltante = item.difference < 0;

                    return (
                      <tr 
                        key={item.id}
                        className={`hover:bg-slate-50/80 transition-colors ${
                          !isMatched ? 'bg-amber-50/20' : ''
                        }`}
                      >
                        <td className="py-3.5 px-4 font-mono font-bold text-indigo-700 shrink-0">
                          {item.sku}
                        </td>
                        <td className="py-3.5 px-4 font-bold text-slate-800">
                          {item.name}
                        </td>
                        <td className="py-3.5 px-3 text-center font-semibold text-slate-500 uppercase text-[11px]">
                          {item.unit}
                        </td>
                        <td className="py-3.5 px-3 text-right font-mono font-bold text-slate-900 bg-slate-50/50 border-x border-slate-100">
                          {item.theoreticalStock.toLocaleString()}
                        </td>
                        <td className="py-3.5 px-3 text-right font-mono font-black text-indigo-900 bg-indigo-50/30 border-r border-indigo-100">
                          {item.physicalStock.toLocaleString()}
                        </td>
                        <td className="py-3.5 px-3 text-center font-mono font-black">
                          {isMatched && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-100 text-emerald-800 border border-emerald-200">
                              <Check className="w-3 h-3" /> 0 (Coincide)
                            </span>
                          )}
                          {isSobrante && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-100 text-amber-900 border border-amber-200">
                              +{item.difference} (Sobrante)
                            </span>
                          )}
                          {isFaltante && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-rose-100 text-rose-900 border border-rose-200">
                              {item.difference} (Faltante)
                            </span>
                          )}
                        </td>
                        <td className="py-3.5 px-4 text-[11px] text-slate-600 leading-tight">
                          {item.notes ? (
                            <span className="bg-slate-100/90 text-slate-800 px-2 py-1 rounded-md border border-slate-200 block">
                              {item.notes}
                            </span>
                          ) : (
                            <span className="text-slate-400 italic">Sin observaciones</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* 4. SECCIÓN DE COMENTARIOS Y FEEDS DE AUDITORÍA */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4 shadow-sm">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-xs font-black uppercase tracking-wider text-slate-800 flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-indigo-600" />
                Historial de Comentarios y Observaciones del Administrador
              </h3>
              <span className="text-[10px] text-slate-400 font-bold uppercase">
                Auditoría Auditable
              </span>
            </div>

            {/* List of comments */}
            <div className="space-y-3 max-h-48 overflow-y-auto pr-1">
              {inventory.adminComments && inventory.adminComments.length > 0 ? (
                inventory.adminComments.map((c) => (
                  <div key={c.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 text-xs space-y-1">
                    <div className="flex items-center justify-between font-bold text-slate-800">
                      <span className="flex items-center gap-1.5 text-indigo-900">
                        <User className="w-3.5 h-3.5 text-indigo-600" />
                        {c.author} <span className="text-[10px] font-normal text-slate-500">({c.role})</span>
                      </span>
                      <span className="text-[10px] text-slate-400 font-mono font-normal">{c.date}</span>
                    </div>
                    <p className="text-slate-700 leading-relaxed font-normal">{c.text}</p>
                  </div>
                ))
              ) : (
                <p className="text-xs text-slate-400 italic p-3 rounded-xl bg-slate-50 border border-dashed border-slate-200 text-center">
                  No hay comentarios del administrador aún. Agrega uno a continuación.
                </p>
              )}
            </div>

            {/* Form to add a new comment */}
            <form onSubmit={handleCommentSubmit} className="flex gap-2 pt-1">
              <input
                type="text"
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Escribir un comentario o aclaración administrativa..."
                className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:bg-white transition-all"
              />
              <button
                type="submit"
                disabled={!commentText.trim()}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-900 text-white font-bold text-xs transition-colors disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1.5 shrink-0 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Agregar Comentario</span>
              </button>
            </form>
          </div>

          {/* Signature Badge if approved */}
          {inventory.signature && (
            <div className="p-4 rounded-2xl bg-gradient-to-r from-emerald-950 via-slate-900 to-indigo-950 text-white border border-emerald-500/40 shadow-xl space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Award className="w-5 h-5 text-emerald-400" />
                  <h4 className="text-xs font-black uppercase text-emerald-300">Firma de Aprobación Registrada</h4>
                </div>
                <span className="text-[10px] font-mono text-emerald-200/80 bg-emerald-500/20 px-2 py-0.5 rounded border border-emerald-500/30">
                  {inventory.signature.certificateHash}
                </span>
              </div>
              <div className="text-xs grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1 border-t border-emerald-500/20 text-slate-300">
                <p>Firmado por: <strong className="text-white">{inventory.signature.signedBy}</strong></p>
                <p>Rol: <strong className="text-white">{inventory.signature.role}</strong></p>
                <p>Fecha/Hora: <strong className="text-white">{inventory.signature.signedAt}</strong></p>
              </div>
            </div>
          )}

        </div>

        {/* 5. MODAL BOTTOM BAR / ADMINISTRATOR ACTIONS */}
        <div className="p-4 sm:p-5 bg-white border-t border-slate-200 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition-colors cursor-pointer"
          >
            Cerrar Vista
          </button>

          <div className="flex items-center gap-2.5 flex-wrap">
            {/* Solicitar Reconteo Button */}
            <button
              type="button"
              onClick={() => setIsRecountModalOpen(true)}
              className="flex-1 sm:flex-none px-4 py-2.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-300 font-bold text-xs transition-all flex items-center justify-center gap-1.5 shadow-sm cursor-pointer"
            >
              <RotateCcw className="w-4 h-4 text-amber-700" />
              <span>Solicitar Reconteo</span>
            </button>

            {/* Firmar y Aprobar Button */}
            <button
              type="button"
              onClick={() => setIsSignatureModalOpen(true)}
              className="flex-1 sm:flex-none px-6 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 via-indigo-600 to-emerald-700 hover:from-emerald-500 hover:to-indigo-500 text-white font-black text-xs transition-all shadow-lg flex items-center justify-center gap-2 cursor-pointer"
            >
              <PenTool className="w-4 h-4" />
              <span>Firmar y Aprobar Toma</span>
            </button>
          </div>
        </div>

      </div>

      {/* ────────────────────────────
          SUB-MODAL 1: SOLICITAR RECONTEO
      ──────────────────────────── */}
      {isRecountModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-amber-500/50 w-full max-w-md rounded-2xl shadow-2xl overflow-hidden text-white space-y-0">
            <div className="bg-gradient-to-r from-amber-950 via-slate-900 to-orange-950 p-5 border-b border-amber-500/30 flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-amber-500/20 text-amber-400 rounded-xl border border-amber-500/40">
                  <RotateCcw className="w-5 h-5 animate-spin" />
                </div>
                <div>
                  <h3 className="text-base font-black">Solicitar Reconteo Físico</h3>
                  <p className="text-xs text-slate-400">Notificará al Auxiliar para volver a recontar la bodega.</p>
                </div>
              </div>
              <button
                onClick={() => setIsRecountModalOpen(false)}
                className="text-slate-400 hover:text-white p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleRecountSubmit} className="p-6 space-y-4 text-xs">
              <div className="p-3 bg-amber-500/10 border border-amber-500/20 rounded-xl text-amber-200 space-y-1">
                <p className="font-bold">⚠️ Cambio de Estado Automático</p>
                <p className="text-[11px] text-amber-100/80">
                  La bodega cambiará su estado a <strong>Reconteo Solicitado</strong> para que el Auxiliar ejecute una segunda verificación.
                </p>
              </div>

              <div className="space-y-1.5">
                <label className="block font-bold text-slate-300">
                  Instrucciones y Motivo del Reconteo <span className="text-rose-400">*</span>
                </label>
                <textarea
                  required
                  rows={4}
                  value={recountReasonInput}
                  onChange={(e) => setRecountReasonInput(e.target.value)}
                  placeholder="Escribe las instrucciones detalladas para el Auxiliar..."
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsRecountModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 font-bold"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-amber-600 hover:bg-amber-500 text-white font-black rounded-xl shadow-lg flex items-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Enviar a Reconteo</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ────────────────────────────
          SUB-MODAL 2: FIRMAR Y APROBAR (DIGITAL SIGNATURE)
      ──────────────────────────── */}
      {isSignatureModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-slate-900 border border-emerald-500/50 w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden text-white my-8">
            
            {/* Header */}
            <div className="bg-gradient-to-r from-emerald-950 via-slate-900 to-indigo-950 p-5 border-b border-emerald-500/30 flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-emerald-500/20 text-emerald-400 rounded-2xl border border-emerald-500/40">
                  <PenTool className="w-6 h-6 animate-pulse" />
                </div>
                <div>
                  <h3 className="text-base font-black text-white">Firma Digital de Aprobación</h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Certifica el cierre conforme de la toma física y la actualización del stock ERP.
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsSignatureModalOpen(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Signature Form */}
            <div className="p-6 space-y-5 text-xs">
              
              {/* Selector Tabs: Typed vs Drawn */}
              <div className="flex rounded-xl bg-slate-800 p-1 border border-slate-700">
                <button
                  type="button"
                  onClick={() => setSignatureMode('typed')}
                  className={`flex-1 py-2 text-center rounded-lg font-bold transition-all ${
                    signatureMode === 'typed'
                      ? 'bg-emerald-600 text-white shadow'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  ✍️ Nombre / Firma Tipográfica
                </button>
                <button
                  type="button"
                  onClick={() => setSignatureMode('drawn')}
                  className={`flex-1 py-2 text-center rounded-lg font-bold transition-all ${
                    signatureMode === 'drawn'
                      ? 'bg-emerald-600 text-white shadow'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  🖌️ Trazo Manual en Pantalla
                </button>
              </div>

              {signatureMode === 'typed' ? (
                <div className="space-y-3">
                  <div className="space-y-1">
                    <label className="block text-[11px] font-bold text-slate-300">
                      Nombre Completo del Administrador Firmante
                    </label>
                    <input
                      type="text"
                      required
                      value={typedName}
                      onChange={(e) => setTypedName(e.target.value)}
                      placeholder="Ej: Gonzalo Espinoza"
                      className="w-full px-3.5 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-white font-bold focus:outline-none focus:border-emerald-500"
                    />
                  </div>

                  {/* Preview Signature Seal */}
                  <div className="p-4 rounded-2xl bg-white text-slate-900 border-2 border-emerald-500/50 shadow-inner text-center space-y-1 relative overflow-hidden">
                    <span className="text-[9px] font-mono uppercase tracking-widest text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded font-black">
                      SELLO DE APROBACIÓN DIGITAL
                    </span>
                    <p className="font-serif italic text-2xl font-bold text-indigo-950 py-2 border-b border-slate-200">
                      {typedName || 'Firma Digital'}
                    </p>
                    <p className="text-[10px] text-slate-500 font-mono pt-1">
                      Aprobado el {new Date().toLocaleDateString('es-CL')} • Rol: Administrador General
                    </p>
                  </div>
                </div>
              ) : (
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="block text-[11px] font-bold text-slate-300">
                      Realiza tu firma con el mouse o pantalla táctil:
                    </label>
                    <button
                      type="button"
                      onClick={clearCanvas}
                      className="text-[10px] text-rose-400 hover:text-rose-300 font-bold"
                    >
                      Limpiar Trazo
                    </button>
                  </div>
                  <div className="border-2 border-dashed border-emerald-500/50 bg-white rounded-2xl overflow-hidden cursor-crosshair">
                    <canvas
                      ref={canvasRef}
                      width={440}
                      height={140}
                      onMouseDown={startDrawing}
                      onMouseMove={draw}
                      onMouseUp={stopDrawing}
                      onMouseLeave={stopDrawing}
                      onTouchStart={startDrawing}
                      onTouchMove={draw}
                      onTouchEnd={stopDrawing}
                      className="w-full h-32 touch-none"
                    />
                  </div>
                </div>
              )}

              {/* Legal Disclaimer Box */}
              <div className="p-3 rounded-xl bg-slate-800/90 border border-slate-700 text-[11px] text-slate-300 space-y-1">
                <p className="font-bold text-emerald-400 flex items-center gap-1">
                  <Lock className="w-3.5 h-3.5" /> Certificado de Registro Inmutable
                </p>
                <p className="text-[10px] text-slate-400 leading-tight">
                  Al hacer clic en "Confirmar Aprobación", se generará la estampilla criptográfica de auditoría y se actualizará el catálogo de bodega automáticamente.
                </p>
              </div>

              {/* Footer */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsSignatureModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-slate-800 text-slate-300 font-bold hover:bg-slate-700"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={handleFinalApprove}
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-400 hover:to-emerald-500 text-white font-black text-xs transition-all shadow-lg flex items-center gap-2 cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Confirmar Aprobación y Firmar</span>
                </button>
              </div>

            </div>
          </div>
        </div>
      )}

    </div>
  );
};
