import React from 'react';
import { LogOut, AlertCircle, Save } from 'lucide-react';

interface LogoutConfirmModalProps {
  onConfirm: () => void;
  onCancel: () => void;
  pendingWork?: { openWarehouses: number; unconfirmedItems: number };
}

export const LogoutConfirmModal: React.FC<LogoutConfirmModalProps> = ({ 
  onConfirm, 
  onCancel, 
  pendingWork 
}) => {
  const hasPending = pendingWork && (pendingWork.openWarehouses > 0 || pendingWork.unconfirmedItems > 0);

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl border border-slate-100 p-6 space-y-4">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-xl bg-amber-100 text-amber-600">
            <LogOut className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-800">Cerrar Sesión</h3>
            <p className="text-xs text-slate-500">¿Está seguro que desea salir de CuentaVoz?</p>
          </div>
        </div>

        {hasPending && (
          <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 flex items-start gap-3">
            <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <div className="text-xs text-amber-800 space-y-1">
              <p className="font-bold">Tiene trabajo sin confirmar:</p>
              <ul className="list-disc list-inside text-[11px] space-y-0.5 text-amber-700">
                {pendingWork!.openWarehouses > 0 && (
                  <li>{pendingWork!.openWarehouses} bodega(s) abierta(s)</li>
                )}
                {pendingWork!.unconfirmedItems > 0 && (
                  <li>{pendingWork!.unconfirmedItems} referencia(s) sin confirmar</li>
                )}
              </ul>
            </div>
          </div>
        )}

        <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center gap-2 text-xs text-slate-600">
          <Save className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>Su progreso se guardará automáticamente como borrador.</span>
        </div>

        <div className="flex items-center gap-3 pt-2">
          <button
            onClick={onCancel}
            className="flex-1 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs transition-colors cursor-pointer"
          >
            Seguir Trabajando
          </button>
          <button
            onClick={onConfirm}
            className="flex-1 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition-colors border border-slate-200 cursor-pointer"
          >
            Cerrar Sesión
          </button>
        </div>
      </div>
    </div>
  );
};
