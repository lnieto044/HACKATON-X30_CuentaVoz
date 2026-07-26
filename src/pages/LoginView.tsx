import React, { useState } from 'react';
import { 
  ShieldCheck, 
  ClipboardList, 
  Sparkles, 
  CheckCircle2, 
  Warehouse,
  LogIn,
  Check,
  Mic
} from 'lucide-react';
import { User, UserRole } from '../types/index';

interface LoginViewProps {
  onLogin: (user: User) => void;
}

export const LoginView: React.FC<LoginViewProps> = ({ onLogin }) => {
  const [role, setRole] = useState<UserRole>('administrador');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    setTimeout(() => {
      setIsLoading(false);
      const name = role === 'administrador' ? 'Luis Nieto' : 'Valentina Burbano';
      const initials = role === 'administrador' ? 'LN' : 'VB';
      const warehouseAccess = role === 'administrador' ? 'Todas las Bodegas (8)' : 'Almacen Suministros';
      const email = role === 'administrador' ? 'admin@cuentavoz.co' : 'auxiliar@cuentavoz.co';

      onLogin({
        username: email,
        name,
        role,
        avatarInitials: initials,
        warehouseAccess,
      });
    }, 300);
  };

  return (
    <div className="min-h-screen w-full bg-white flex items-center justify-center p-4 sm:p-8">
      <div className="w-full max-w-4xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden grid grid-cols-1 lg:grid-cols-2">
        
        {/* LEFT — Branding */}
        <div className="p-8 sm:p-10 bg-[#1B3A6B] text-white flex flex-col justify-between relative overflow-hidden">
          {/* Decorative circles */}
          <div className="absolute -top-20 -right-20 w-64 h-64 bg-white/5 rounded-full" />
          <div className="absolute -bottom-16 -left-16 w-48 h-48 bg-[#E8A33D]/10 rounded-full" />

          <div className="relative z-10 space-y-6">
            {/* Logo */}
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 bg-[#E8A33D] rounded-xl flex items-center justify-center shadow-lg">
                <Mic className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-black tracking-tight">CuentaVoz</h1>
                <p className="text-[11px] text-[#E8A33D] font-bold tracking-wide">Tu voz cuenta</p>
              </div>
            </div>

            {/* Title */}
            <div className="space-y-3 pt-4">
              <h2 className="text-2xl sm:text-3xl font-bold leading-tight">
                Inventarios por voz con inteligencia artificial
              </h2>
              <p className="text-sm text-white/70 leading-relaxed">
                Conteo asistido, conciliación automática y auditoría blindada para la operación de Piscilago.
              </p>
            </div>

            {/* Features */}
            <div className="space-y-3 pt-4">
              <div className="flex items-center gap-3 p-3 rounded-xl bg-white/5 border border-white/10">
                <Sparkles className="w-5 h-5 text-[#E8A33D] shrink-0" />
                <div>
                  <p className="text-xs font-bold">Agente IA con Gemini</p>
                  <p className="text-[10px] text-white/50">Reconocimiento de voz y validación inteligente</p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-3 rounded-xl bg-white/5 border border-white/10">
                <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                <div>
                  <p className="text-xs font-bold">Conciliación en tiempo real</p>
                  <p className="text-[10px] text-white/50">Alertas automáticas de desviación vs ERP</p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-3 rounded-xl bg-white/5 border border-white/10">
                <Warehouse className="w-5 h-5 text-white/70 shrink-0" />
                <div>
                  <p className="text-xs font-bold">48 bodegas en paralelo</p>
                  <p className="text-[10px] text-white/50">Doble conteo ciego y cierre con firma digital</p>
                </div>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="relative z-10 flex items-center justify-between pt-6 mt-6 border-t border-white/10 text-[10px] text-white/40">
            <span>Hackathon Colsubsidio × 30X · Jul 2026</span>
            <span>v1.0.0</span>
          </div>
        </div>

        {/* RIGHT — Login Form */}
        <div className="p-8 sm:p-10 flex flex-col justify-center bg-white">
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-bold text-[#1B3A6B]">Iniciar Sesión</h2>
              <p className="text-xs text-slate-500 mt-1">Seleccione su rol para acceder al sistema.</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Role Selection */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-[#1B3A6B] uppercase tracking-wider">
                  Rol de Acceso
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setRole('auxiliar')}
                    className={`p-4 rounded-xl border-2 text-left transition-all cursor-pointer ${
                      role === 'auxiliar'
                        ? 'border-[#1B3A6B] bg-[#E9EEF6] shadow-sm'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className={`p-2 rounded-lg ${role === 'auxiliar' ? 'bg-[#1B3A6B] text-white' : 'bg-slate-100 text-slate-400'}`}>
                        <ClipboardList className="w-4 h-4" />
                      </div>
                      {role === 'auxiliar' && (
                        <div className="w-5 h-5 rounded-full bg-[#1B3A6B] text-white flex items-center justify-center">
                          <Check className="w-3 h-3" />
                        </div>
                      )}
                    </div>
                    <p className={`text-sm font-bold ${role === 'auxiliar' ? 'text-[#1B3A6B]' : 'text-slate-700'}`}>
                      Auxiliar
                    </p>
                    <p className="text-[10px] text-slate-500 mt-0.5">
                      Conteo físico y ejecución en terreno
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setRole('administrador')}
                    className={`p-4 rounded-xl border-2 text-left transition-all cursor-pointer ${
                      role === 'administrador'
                        ? 'border-[#1B3A6B] bg-[#E9EEF6] shadow-sm'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className={`p-2 rounded-lg ${role === 'administrador' ? 'bg-[#1B3A6B] text-white' : 'bg-slate-100 text-slate-400'}`}>
                        <ShieldCheck className="w-4 h-4" />
                      </div>
                      {role === 'administrador' && (
                        <div className="w-5 h-5 rounded-full bg-[#1B3A6B] text-white flex items-center justify-center">
                          <Check className="w-3 h-3" />
                        </div>
                      )}
                    </div>
                    <p className={`text-sm font-bold ${role === 'administrador' ? 'text-[#1B3A6B]' : 'text-slate-700'}`}>
                      Administrador
                    </p>
                    <p className="text-[10px] text-slate-500 mt-0.5">
                      Auditoría, reportes y configuración
                    </p>
                  </button>
                </div>
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3.5 px-4 bg-[#1B3A6B] hover:bg-[#10294C] text-white font-bold text-sm rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {isLoading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    <span>Ingresando...</span>
                  </>
                ) : (
                  <>
                    <LogIn className="w-4 h-4" />
                    <span>Ingresar como {role === 'administrador' ? 'Administrador' : 'Auxiliar'}</span>
                  </>
                )}
              </button>
            </form>

            {/* Info */}
            <p className="text-[10px] text-slate-400 text-center pt-2">
              Equipo: Luis Nieto · Valentina Burbano · Stephanie · Diana
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
