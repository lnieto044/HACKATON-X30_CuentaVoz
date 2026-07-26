import React from 'react';
import { 
  Search, 
  Warehouse, 
  Plus, 
  Bell, 
  Sparkles,
  ChevronRight,
  LogOut,
  User as UserIcon,
  ShieldCheck,
  ClipboardList
} from 'lucide-react';
import { ActiveTab, User, Warehouse as WarehouseType } from '../../types/index';

interface HeaderProps {
  activeTab: ActiveTab;
  currentUser: User | null;
  onLogout: () => void;
  warehouses?: WarehouseType[];
}

export const Header: React.FC<HeaderProps> = ({ activeTab, currentUser, onLogout, warehouses = [] }) => {
  const getTabTitles = (tab: ActiveTab) => {
    switch (tab) {
      case 'inicio':
        return { title: 'Inicio', subtitle: 'Resumen del día, accesos rápidos y actividad reciente' };
      case 'dashboard':
        return { title: 'Panel de Control', subtitle: 'Resumen ejecutivo y métricas de la operación' };
      case 'bodegas':
        return { title: 'Gestión de Bodegas', subtitle: 'Estado en vivo de las instalaciones y capacidades' };
      case 'productos':
        return { title: 'Catálogo de Productos', subtitle: 'Maestro de SKUs, existencias teóricas y precios' };
      case 'inventarios':
        return { title: 'Conteo e Inventarios', subtitle: 'Tomas físicas, auditorías y avance en tiempo real' };
      case 'reportes':
        return { title: 'Reportes y Consolidado', subtitle: 'Archivos oficiales, consolidado ERP y analítica IA' };
      case 'ejecucion':
        return { title: 'Conteo por Voz • CuentaVoz', subtitle: 'Tu voz cuenta — asistencia IA en tiempo real' };
      case 'configuracion':
        return { title: 'Configuración del Sistema', subtitle: 'Firebase, catálogo ERP, Agente IA y diagnósticos' };
      case 'perfil':
        return { title: 'Mi Perfil', subtitle: 'Datos personales, seguridad y preferencias de voz' };
      case 'aprobaciones':
        return { title: 'Aprobaciones Pendientes', subtitle: 'Productos y bodegas creadas en campo por aprobar' };
      default:
        return { title: 'CuentaVoz', subtitle: 'Tu voz cuenta' };
    }
  };

  const { title, subtitle } = getTabTitles(activeTab);

  return (
    <header className="h-20 bg-white border-b border-slate-200 flex items-center justify-between px-8 shadow-sm sticky top-0 z-30">
      {/* Title & Subtitle */}
      <div className="flex flex-col">
        <h2 className="text-lg font-bold text-slate-800 leading-tight">{title}</h2>
        <p className="text-sm text-slate-500 mt-1">{subtitle}</p>
      </div>

      {/* Actions & Search */}
      <div className="flex items-center gap-4">
        {/* Global Search Bar */}
        <div className="relative hidden md:block w-64">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Buscar por SKU, código o nombre..."
            className="w-full bg-slate-50 border border-slate-200 rounded-lg pl-9 pr-4 py-1.5 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:bg-white transition-all"
            readOnly
          />
        </div>

        {/* Warehouse Filter */}
        <div className="hidden lg:flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-xs text-slate-700">
          <Warehouse className="w-3.5 h-3.5 text-indigo-600" />
          <select className="bg-transparent font-medium text-slate-800 focus:outline-none cursor-pointer">
            <option value="all">Todas las Bodegas ({warehouses.length || 8})</option>
            {warehouses.map(w => (
              <option key={w.id} value={w.id}>{w.name}</option>
            ))}
          </select>
        </div>

        {/* Primary Action Button */}
        <button className="px-4 py-2 bg-indigo-50 border border-indigo-100 text-indigo-700 hover:bg-indigo-100 rounded-lg text-sm font-semibold transition-colors cursor-pointer flex items-center gap-2">
          <Plus className="w-4 h-4 text-indigo-600" />
          <span>Nueva Toma Física</span>
        </button>

        <div className="w-px h-6 bg-slate-200 mx-1 hidden sm:block" />

        {/* Notifications Icon with Alert Dot */}
        <div className="relative cursor-pointer p-1 text-slate-400 hover:text-slate-600 transition-colors">
          <span className="absolute top-0 right-0 w-2 h-2 bg-red-500 rounded-full border-2 border-white" />
          <Bell className="w-5 h-5" />
        </div>

        <div className="w-px h-6 bg-slate-200 mx-1 hidden sm:block" />

        {/* User Role Badge & Logout */}
        {currentUser && (
          <div className="flex items-center gap-2 bg-slate-100 hover:bg-slate-200/80 p-1.5 pl-3 rounded-xl border border-slate-200/80 transition-colors">
            <div className="flex items-center gap-2">
              <span className={`w-2 h-2 rounded-full ${currentUser.role === 'administrador' ? 'bg-indigo-600' : 'bg-emerald-500'}`} />
              <div className="flex flex-col text-left">
                <span className="text-xs font-bold text-slate-800 leading-none">{currentUser.name}</span>
                <span className="text-[10px] text-slate-500 font-semibold mt-0.5">
                  {currentUser.role === 'administrador' ? 'Admin Bodega' : 'Auxiliar de Inventarios'}
                </span>
              </div>
            </div>

            <button
              onClick={onLogout}
              className="ml-1 p-1.5 rounded-lg bg-white border border-slate-200 text-slate-500 hover:text-red-600 hover:border-red-200 transition-colors cursor-pointer"
              title="Cerrar Sesión / Salir"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>
    </header>
  );
};
