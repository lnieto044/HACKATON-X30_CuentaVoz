import React, { useState } from 'react';
import { 
  User, 
  Camera, 
  Mail, 
  Phone, 
  Hash, 
  Warehouse, 
  Lock, 
  Fingerprint, 
  LogOut, 
  Mic, 
  Globe, 
  Gauge,
  MessageSquare,
  Save,
  CheckCircle2
} from 'lucide-react';
import { User as UserType } from '../types/index';

interface PerfilViewProps {
  currentUser: UserType;
  onLogout: () => void;
}

export const PerfilView: React.FC<PerfilViewProps> = ({ currentUser, onLogout }) => {
  const [name, setName] = useState(currentUser.name);
  const [email, setEmail] = useState(`${currentUser.username}`);
  const [phone, setPhone] = useState('+57 300 123 4567');
  const [employeeCode, setEmployeeCode] = useState('EMP-2026-0042');
  const [voiceLanguage, setVoiceLanguage] = useState('es-CO');
  const [voiceSpeed, setVoiceSpeed] = useState(1.0);
  const [voiceConfirmation, setVoiceConfirmation] = useState(true);
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="space-y-6 max-w-3xl">
      {/* Header */}
      <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm">
        <div className="flex items-center gap-5">
          {/* Avatar */}
          <div className="relative">
            <div className="w-20 h-20 rounded-2xl bg-indigo-600 text-white flex items-center justify-center text-2xl font-black">
              {currentUser.avatarInitials}
            </div>
            <button className="absolute -bottom-1 -right-1 p-1.5 rounded-lg bg-white border border-slate-200 shadow-sm text-slate-500 hover:text-indigo-600 cursor-pointer">
              <Camera className="w-3.5 h-3.5" />
            </button>
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-800">{currentUser.name}</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {currentUser.role === 'administrador' ? 'Administrador de Bodega' : 'Auxiliar de Inventarios'}
            </p>
            <span className="inline-flex items-center gap-1.5 mt-2 px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-700 text-[10px] font-bold">
              <Warehouse className="w-3 h-3" />
              {currentUser.warehouseAccess}
            </span>
          </div>
        </div>
      </div>

      {/* Datos personales */}
      <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-4">
        <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
          <User className="w-4 h-4 text-indigo-600" />
          Datos Personales
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-500">Nombre Completo</label>
            <div className="relative">
              <User className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input value={name} onChange={e => setName(e.target.value)} className="w-full bg-slate-50 border border-slate-200 rounded-lg pl-9 pr-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-indigo-500" />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-500">Correo Corporativo</label>
            <div className="relative">
              <Mail className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input value={email} onChange={e => setEmail(e.target.value)} className="w-full bg-slate-50 border border-slate-200 rounded-lg pl-9 pr-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-indigo-500" />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-500">Teléfono</label>
            <div className="relative">
              <Phone className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input value={phone} onChange={e => setPhone(e.target.value)} className="w-full bg-slate-50 border border-slate-200 rounded-lg pl-9 pr-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-indigo-500" />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-500">Código de Empleado</label>
            <div className="relative">
              <Hash className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input value={employeeCode} onChange={e => setEmployeeCode(e.target.value)} className="w-full bg-slate-50 border border-slate-200 rounded-lg pl-9 pr-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-indigo-500" />
            </div>
          </div>
        </div>
      </div>

      {/* Seguridad de la cuenta */}
      <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-4">
        <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
          <Lock className="w-4 h-4 text-indigo-600" />
          Seguridad de la Cuenta
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <button className="p-3 rounded-xl bg-slate-50 border border-slate-200 hover:border-indigo-300 transition-all text-left cursor-pointer">
            <Lock className="w-4 h-4 text-slate-600 mb-1" />
            <span className="text-xs font-bold text-slate-700 block">Cambiar PIN</span>
            <span className="text-[10px] text-slate-400">Último cambio: hace 15 días</span>
          </button>
          <button className="p-3 rounded-xl bg-slate-50 border border-slate-200 hover:border-indigo-300 transition-all text-left cursor-pointer">
            <Fingerprint className="w-4 h-4 text-slate-600 mb-1" />
            <span className="text-xs font-bold text-slate-700 block">Registrar Huella</span>
            <span className="text-[10px] text-slate-400">Biometría de la tableta</span>
          </button>
          <button onClick={onLogout} className="p-3 rounded-xl bg-rose-50 border border-rose-200 hover:border-rose-300 transition-all text-left cursor-pointer">
            <LogOut className="w-4 h-4 text-rose-600 mb-1" />
            <span className="text-xs font-bold text-rose-700 block">Cerrar en Todos</span>
            <span className="text-[10px] text-rose-400">Cerrar todas las sesiones</span>
          </button>
        </div>
      </div>

      {/* Preferencias de voz */}
      <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-4">
        <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
          <Mic className="w-4 h-4 text-indigo-600" />
          Preferencias de Voz
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-500 flex items-center gap-1">
              <Globe className="w-3 h-3" /> Idioma del Reconocimiento
            </label>
            <select value={voiceLanguage} onChange={e => setVoiceLanguage(e.target.value)} className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-indigo-500 cursor-pointer">
              <option value="es-CO">Español (Colombia)</option>
              <option value="es-CL">Español (Chile)</option>
              <option value="es-MX">Español (México)</option>
              <option value="es-ES">Español (España)</option>
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-500 flex items-center gap-1">
              <Gauge className="w-3 h-3" /> Velocidad de Respuesta
            </label>
            <input type="range" min="0.5" max="2" step="0.1" value={voiceSpeed} onChange={e => setVoiceSpeed(Number(e.target.value))} className="w-full accent-indigo-600 cursor-pointer" />
            <span className="text-[10px] text-slate-500">{voiceSpeed}x</span>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-500 flex items-center gap-1">
              <MessageSquare className="w-3 h-3" /> Confirmación Hablada
            </label>
            <label className="flex items-center gap-2 cursor-pointer mt-1">
              <input type="checkbox" checked={voiceConfirmation} onChange={e => setVoiceConfirmation(e.target.checked)} className="w-4 h-4 accent-indigo-600 rounded cursor-pointer" />
              <span className="text-xs text-slate-700">{voiceConfirmation ? 'Activada' : 'Desactivada'}</span>
            </label>
          </div>
        </div>
      </div>

      {/* Guardar */}
      <div className="flex justify-end">
        <button onClick={handleSave} className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-md transition-all flex items-center gap-2 cursor-pointer">
          {saved ? <CheckCircle2 className="w-4 h-4" /> : <Save className="w-4 h-4" />}
          <span>{saved ? 'Guardado' : 'Guardar Cambios'}</span>
        </button>
      </div>
    </div>
  );
};
