import React from 'react';
import { 
  LayoutDashboard, 
  Warehouse, 
  Package, 
  ClipboardList, 
  BarChart3, 
  Sparkles, 
  ChevronLeft, 
  ChevronRight, 
  ShieldCheck, 
  UserCheck, 
  LogOut,
  User as UserIcon,
  Sliders,
  Home,
  CheckSquare
} from 'lucide-react';
import { ActiveTab, User } from '../../types/index';

interface SidebarProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  collapsed: boolean;
  setCollapsed: (collapsed: boolean) => void;
  currentUser: User | null;
  onLogout: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  setActiveTab,
  collapsed,
  setCollapsed,
  currentUser,
  onLogout
}) => {
  const navItems = [
    {
      id: 'inicio' as ActiveTab,
      label: 'Inicio',
      icon: Home,
      badge: null,
    },
    {
      id: 'dashboard' as ActiveTab,
      label: 'Panel',
      icon: LayoutDashboard,
      badge: null,
    },
    {
      id: 'bodegas' as ActiveTab,
      label: 'Bodegas',
      icon: Warehouse,
      badge: '4 Activas',
    },
    {
      id: 'productos' as ActiveTab,
      label: 'Productos',
      icon: Package,
      badge: '3.4k SKUs',
    },
    {
      id: 'inventarios' as ActiveTab,
      label: 'Conteo',
      icon: ClipboardList,
      badge: '2 en curso',
    },
    {
      id: 'reportes' as ActiveTab,
      label: 'Reportes',
      icon: BarChart3,
      badge: null,
    },
    ...(currentUser?.role === 'administrador' ? [
      {
        id: 'aprobaciones' as ActiveTab,
        label: 'Aprobaciones',
        icon: CheckSquare,
        badge: '3',
      },
      {
        id: 'configuracion' as ActiveTab,
        label: 'Configuración',
        icon: Sliders,
        badge: 'Admin',
      }
    ] : []),
    {
      id: 'perfil' as ActiveTab,
      label: 'Mi Perfil',
      icon: UserIcon,
      badge: null,
    },
  ];

  return (
    <aside 
      className={`relative flex flex-col bg-[#1B3A6B] text-white transition-all duration-300 z-30 select-none border-r border-[#10294C] ${
        collapsed ? 'w-20' : 'w-64'
      }`}
    >
      {/* Brand Header */}
      <div className="h-16 flex items-center justify-between px-5 border-b border-white/10 bg-[#10294C]">
        
        {/* Brand Header */}
<div className="h-16 flex items-center justify-between px-5 border-b border-white/10 bg-[#10294C]">

  {/* Logo + Nombre */}
  <div className="flex items-center gap-3 flex-1 overflow-hidden">

    {/* Logo */}
    <img
      src="https://res.cloudinary.com/dbussh6oa/image/upload/v1785038458/logo_CuentaVoz-removebg-preview_phhiea.png"
      alt="CuentaVoz"
      className="w-10 h-10 rounded-lg object-contain shrink-0"
    />

    {/* Texto */}
    {!collapsed && (
      <div className="flex items-center gap-2 min-w-0">

        <span className="text-white font-black tracking-tight text-2xl truncate">
          CUENTAVOZ
        </span>

        <span className="text-[10px] font-black uppercase px-2 py-1 rounded-md bg-[#E8A33D] text-[#10294C] tracking-wider">
          AI
        </span>

      </div>
    )}

  </div>

  {/* Toggle */}
  <button
    onClick={() => setCollapsed(!collapsed)}
    className="p-2 rounded-lg bg-white/10 text-white/70 hover:text-white hover:bg-white/20 transition-colors"
    title={collapsed ? "Expandir menú" : "Colapsar menú"}
  >
    {collapsed ? (
      <ChevronRight className="w-5 h-5" />
    ) : (
      <ChevronLeft className="w-5 h-5" />
    )}
  </button>

</div>

        {/* Toggle Button */}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="p-1.5 rounded-lg bg-white/10 text-white/70 hover:text-white hover:bg-white/20 transition-colors"
          title={collapsed ? 'Expandir menú' : 'Colapsar menú'}
        >
          {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>
      </div>

      {/* Navigation Label */}
      {!collapsed && (
        <div className="px-5 pt-5 pb-2 text-[10px] font-bold uppercase tracking-widest text-slate-500">
          Navegación
        </div>
      )}

      {/* Navigation Items */}
      <nav className="flex-1 px-3 py-2 space-y-1 overflow-y-auto custom-scrollbar">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id || (item.id === 'inventarios' && activeTab === 'ejecucion');

          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl font-medium text-sm transition-colors group relative ${
                isActive
                  ? 'bg-white/15 text-white shadow-sm font-semibold border-l-3 border-[#E8A33D]'
                  : 'text-white/60 hover:text-white hover:bg-white/10'
              }`}
            >
              <Icon className={`w-5 h-5 shrink-0 ${isActive ? 'text-white' : 'opacity-70 group-hover:opacity-100'}`} />

              {!collapsed && (
                <div className="flex-1 flex items-center justify-between min-w-0 text-left">
                  <span className="truncate">{item.label}</span>
                  {item.badge && (
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      isActive 
                        ? 'bg-[#E8A33D]/20 text-[#E8A33D]' 
                        : 'bg-white/10 text-white/50'
                    }`}>
                      {item.badge}
                    </span>
                  )}
                </div>
              )}

              {/* Tooltip on Collapsed State */}
              {collapsed && (
                <div className="absolute left-full ml-3 px-3 py-1.5 bg-[#1B3A6B] border border-[#2A4F8A] rounded-lg text-xs font-medium text-white opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity z-50 whitespace-nowrap shadow-xl">
                  {item.label}
                </div>
              )}
            </button>
          );
        })}
      </nav>

      {/* AI Assistant Banner */}
      {!collapsed && (
        <div className="mx-3 my-3 p-3.5 rounded-xl bg-white/5 border border-white/10">
          <div className="flex items-center gap-2 mb-1">
            <span className="flex h-2 w-2 rounded-full bg-emerald-400" />
            <span className="text-xs font-bold text-[#E8A33D] flex items-center gap-1">
              Motor IA Escaneo
            </span>
          </div>
          <p className="text-[11px] text-white/50 leading-relaxed">
            Detección de diferencias y conciliación en tiempo real.
          </p>
        </div>
      )}

      {/* User Profile Footer */}
      <div className="p-3.5 border-t border-white/10 bg-[#10294C]">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-[#E8A33D]/20 border border-[#E8A33D]/30 text-[#E8A33D] flex items-center justify-center text-xs font-bold shrink-0">
              {currentUser?.avatarInitials || 'JD'}
            </div>

            {!collapsed && (
              <div className="flex-1 min-w-0">
                <p className="text-xs font-bold text-white truncate">
                  {currentUser?.name || 'Juan Delgado'}
                </p>
                <div className="flex items-center gap-1 mt-0.5">
                  <span className={`text-[9px] uppercase font-extrabold px-1.5 py-0.2 rounded ${
                    currentUser?.role === 'administrador'
                      ? 'bg-[#E8A33D]/20 text-[#E8A33D] border border-[#E8A33D]/30'
                      : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                  }`}>
                    {currentUser?.role === 'administrador' ? 'Admin Bodega' : 'Auxiliar Inv.'}
                  </span>
                </div>
              </div>
            )}
          </div>

          {!collapsed && (
            <button
              onClick={onLogout}
              className="p-1.5 rounded-lg text-white/40 hover:text-white hover:bg-white/10 transition-colors"
              title="Cerrar sesión"
            >
              <LogOut className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </aside>
  );
};
