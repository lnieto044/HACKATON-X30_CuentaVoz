import React, { useState } from 'react';
import { 
  CheckCircle2, 
  XCircle, 
  Clock, 
  Package, 
  Warehouse, 
  User, 
  AlertCircle,
  ShieldCheck
} from 'lucide-react';
import { PendingApproval } from '../types/index';

interface AprobacionesViewProps {
  onApprove: (id: string) => void;
  onReject: (id: string) => void;
}

export const AprobacionesView: React.FC<AprobacionesViewProps> = ({ onApprove, onReject }) => {
  const [approvals, setApprovals] = useState<PendingApproval[]>([
    {
      id: 'pa-1',
      type: 'product',
      name: 'Atún en Lomo Conserva 170g',
      createdBy: 'Carlos Mendoza',
      createdAt: '2026-07-23 09:15',
      quantity: 50,
      unit: 'Latas',
      warehouseName: 'Bodega Central Santiago',
      status: 'pending'
    },
    {
      id: 'pa-2',
      type: 'product',
      name: 'Guantes Látex Talla M (Caja 50u)',
      createdBy: 'Mariana Reyes',
      createdAt: '2026-07-23 10:30',
      quantity: 12,
      unit: 'Cajas',
      warehouseName: 'Almacén Frío & Perecibles',
      status: 'pending'
    },
    {
      id: 'pa-3',
      type: 'warehouse',
      name: 'Bodega Norte Climatizada',
      createdBy: 'Carlos Mendoza',
      createdAt: '2026-07-22 14:00',
      status: 'pending'
    },
  ]);

  const handleApprove = (id: string) => {
    setApprovals(prev => prev.map(a => a.id === id ? { ...a, status: 'approved' as const } : a));
    onApprove(id);
  };

  const handleReject = (id: string) => {
    setApprovals(prev => prev.map(a => a.id === id ? { ...a, status: 'rejected' as const } : a));
    onReject(id);
  };

  const pending = approvals.filter(a => a.status === 'pending');
  const resolved = approvals.filter(a => a.status !== 'pending');

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded text-[10px] font-extrabold uppercase bg-amber-100 text-amber-700 tracking-wider">
              Aprobaciones Pendientes
            </span>
            {pending.length > 0 && (
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-700 animate-pulse">
                {pending.length} por revisar
              </span>
            )}
          </div>
          <h2 className="text-xl font-black text-slate-900">Productos y Bodegas Creadas en Campo</h2>
          <p className="text-xs text-slate-500 mt-1">
            Lo que se creó durante la toma física esperando su firma de aprobación.
          </p>
        </div>
        <div className="p-3 rounded-xl bg-amber-50 text-amber-600">
          <ShieldCheck className="w-6 h-6" />
        </div>
      </div>

      {/* Pendientes */}
      {pending.length === 0 ? (
        <div className="bg-white p-12 text-center rounded-2xl border border-slate-200 space-y-3">
          <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-2xl flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <h4 className="text-sm font-bold text-slate-700">Todo al día</h4>
          <p className="text-xs text-slate-400">No hay elementos pendientes de aprobación.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {pending.map(item => (
            <div key={item.id} className="p-5 rounded-2xl bg-white border border-amber-200 shadow-sm space-y-4">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className={`p-2.5 rounded-xl ${item.type === 'product' ? 'bg-indigo-50 text-indigo-600' : 'bg-emerald-50 text-emerald-600'}`}>
                    {item.type === 'product' ? <Package className="w-5 h-5" /> : <Warehouse className="w-5 h-5" />}
                  </div>
                  <div>
                    <span className="text-[10px] font-bold uppercase text-slate-400">
                      {item.type === 'product' ? 'Nuevo Producto' : 'Nueva Bodega'}
                    </span>
                    <h4 className="text-sm font-bold text-slate-800">{item.name}</h4>
                    {item.quantity && (
                      <p className="text-xs text-slate-500 mt-0.5">
                        Cantidad contada: <strong>{item.quantity} {item.unit}</strong>
                        {item.warehouseName && ` · ${item.warehouseName}`}
                      </p>
                    )}
                  </div>
                </div>

                <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-200 flex items-center gap-1 shrink-0">
                  <Clock className="w-3 h-3" />
                  Pendiente
                </span>
              </div>

              <div className="flex items-center justify-between text-xs text-slate-500 p-3 rounded-xl bg-slate-50 border border-slate-100">
                <span className="flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-indigo-600" />
                  Creado por: <strong className="text-slate-700">{item.createdBy}</strong>
                </span>
                <span className="font-mono text-[10px]">{item.createdAt}</span>
              </div>

              <div className="flex items-center gap-3">
                <button
                  onClick={() => handleApprove(item.id)}
                  className="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition-all flex items-center justify-center gap-2 cursor-pointer shadow-sm"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Aprobar</span>
                </button>
                <button
                  onClick={() => handleReject(item.id)}
                  className="flex-1 py-2.5 rounded-xl bg-white border border-rose-300 text-rose-700 font-bold text-xs transition-all flex items-center justify-center gap-2 cursor-pointer hover:bg-rose-50"
                >
                  <XCircle className="w-4 h-4" />
                  <span>Rechazar</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Resueltas */}
      {resolved.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider">Resueltas Recientemente</h3>
          {resolved.map(item => (
            <div key={item.id} className={`p-4 rounded-xl border flex items-center justify-between ${item.status === 'approved' ? 'bg-emerald-50 border-emerald-200' : 'bg-rose-50 border-rose-200'}`}>
              <div className="flex items-center gap-3">
                {item.status === 'approved' ? <CheckCircle2 className="w-4 h-4 text-emerald-600" /> : <XCircle className="w-4 h-4 text-rose-600" />}
                <span className="text-xs font-bold text-slate-700">{item.name}</span>
              </div>
              <span className={`text-[10px] font-bold ${item.status === 'approved' ? 'text-emerald-700' : 'text-rose-700'}`}>
                {item.status === 'approved' ? 'Aprobado' : 'Rechazado'}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
