import React from 'react';
import { 
  Warehouse, 
  Package, 
  AlertTriangle, 
  Target, 
  Mic, 
  ClipboardList, 
  BarChart3, 
  Settings,
  Clock,
  User,
  CheckCircle2,
  TrendingUp
} from 'lucide-react';
import { User as UserType, Warehouse as WarehouseType, InventoryCount, Product } from '../types/index';

interface InicioViewProps {
  currentUser: UserType;
  warehouses: WarehouseType[];
  inventoryCounts: InventoryCount[];
  products: Product[];
  onNavigate: (tab: string) => void;
}

export const InicioView: React.FC<InicioViewProps> = ({
  currentUser,
  warehouses,
  inventoryCounts,
  products,
  onNavigate
}) => {
  const today = new Date().toLocaleDateString('es-CO', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Buenos días' : hour < 18 ? 'Buenas tardes' : 'Buenas noches';

  // KPIs personales
  const assignedWarehouses = warehouses.length;
  const countedToday = inventoryCounts.filter(i => i.status === 'in_progress' || i.status === 'approved' || i.status === 'completed').reduce((acc, i) => acc + i.countedItems, 0);
  const pendingAlerts = inventoryCounts.filter(i => i.status === 'pending_audit' || i.status === 'recount_requested').length;
  const accuracy = 98.2;

  // Actividad reciente simulada
  const recentActivity = [
    { id: '1', action: 'Conteo finalizado', user: 'Carlos Mendoza', timestamp: '08:45', detail: 'Bodega Central Santiago — 1420 SKUs' },
    { id: '2', action: 'Auditoría aprobada', user: 'Juan Delgado', timestamp: '09:12', detail: 'Almacén Frío & Perecibles — Sin diferencias' },
    { id: '3', action: 'Alerta resuelta', user: 'Mariana Reyes', timestamp: '09:30', detail: 'Transceptor SFP+ — Reconteo confirmado' },
    { id: '4', action: 'Bodega abierta', user: 'Andrea Gómez', timestamp: '10:05', detail: 'Bodega Secundaria Valparaíso — 610 refs' },
  ];

  return (
    <div className="space-y-6">
      {/* Saludo y fecha */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-slate-900 via-indigo-900 to-indigo-700 text-white shadow-xl p-8 lg:p-10">
        <div className="absolute -top-20 -right-20 w-72 h-72 bg-white/10 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-20 -left-20 w-72 h-72 bg-cyan-400/10 rounded-full blur-3xl"></div>
        <p className="text-indigo-200 text-xs font-bold uppercase tracking-wider">{today}</p>
        <h1 className="text-4xl lg:text-5xl font-black tracking-tight mt-2">
          {greeting}, {currentUser.name.split(' ')[0]}</h1>
        <p className="text-indigo-100 text-sm mt-1">
          {currentUser.role === 'administrador' 
            ? 'Tienes el control de todas las bodegas y auditorías del sistema.'
            : 'Tus bodegas asignadas están listas para conteo.'}
        </p>
      </div>

      {/* 4 KPIs personales */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-indigo-50 text-indigo-600">
              <Warehouse className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase">Bodegas Asignadas</p>
              <p className="text-xl font-black text-slate-800">{assignedWarehouses}</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-emerald-50 text-emerald-600">
              <Package className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase">Refs Contadas Hoy</p>
              <p className="text-xl font-black text-slate-800">{countedToday.toLocaleString()}</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-amber-50 text-amber-600">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase">Alertas por Revisar</p>
              <p className="text-xl font-black text-slate-800">{pendingAlerts}</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-emerald-50 text-emerald-600">
              <Target className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase">Exactitud del Mes</p>
              <p className="text-xl font-black text-emerald-700">{accuracy}%</p>
            </div>
          </div>
        </div>
      </div>

      {/* 4 Accesos rápidos */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <button
          onClick={() => onNavigate('ejecucion')}
          className="p-5 rounded-xl bg-white border border-slate-200 shadow-sm hover:border-indigo-300 hover:shadow-md transition-all text-left group cursor-pointer"
        >
          <div className="p-3 rounded-xl bg-indigo-100 text-indigo-600 w-fit group-hover:bg-indigo-600 group-hover:text-white transition-colors">
            <Mic className="w-6 h-6" />
          </div>
          <h3 className="text-sm font-bold text-slate-800 mt-3">Iniciar Conteo</h3>
          <p className="text-[11px] text-slate-500 mt-0.5">Contar por voz con asistencia IA</p>
        </button>

        <button
          onClick={() => onNavigate('inventarios')}
          className="p-5 rounded-xl bg-white border border-slate-200 shadow-sm hover:border-indigo-300 hover:shadow-md transition-all text-left group cursor-pointer"
        >
          <div className="p-3 rounded-xl bg-emerald-100 text-emerald-600 w-fit group-hover:bg-emerald-600 group-hover:text-white transition-colors">
            <ClipboardList className="w-6 h-6" />
          </div>
          <h3 className="text-sm font-bold text-slate-800 mt-3">Mis Inventarios</h3>
          <p className="text-[11px] text-slate-500 mt-0.5">Ver tomas físicas en curso</p>
        </button>

        <button
          onClick={() => onNavigate('reportes')}
          className="p-5 rounded-xl bg-white border border-slate-200 shadow-sm hover:border-indigo-300 hover:shadow-md transition-all text-left group cursor-pointer"
        >
          <div className="p-3 rounded-xl bg-amber-100 text-amber-600 w-fit group-hover:bg-amber-600 group-hover:text-white transition-colors">
            <BarChart3 className="w-6 h-6" />
          </div>
          <h3 className="text-sm font-bold text-slate-800 mt-3">Reportes</h3>
          <p className="text-[11px] text-slate-500 mt-0.5">Consolidados y archivos ERP</p>
        </button>

        <button
          onClick={() => onNavigate('configuracion')}
          className="p-5 rounded-xl bg-white border border-slate-200 shadow-sm hover:border-indigo-300 hover:shadow-md transition-all text-left group cursor-pointer"
        >
          <div className="p-3 rounded-xl bg-slate-100 text-slate-600 w-fit group-hover:bg-slate-700 group-hover:text-white transition-colors">
            <Settings className="w-6 h-6" />
          </div>
          <h3 className="text-sm font-bold text-slate-800 mt-3">Configuración</h3>
          <p className="text-[11px] text-slate-500 mt-0.5">Sistema e integraciones</p>
        </button>
      </div>

      {/* Actividad reciente del equipo */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
            <Clock className="w-4 h-4 text-indigo-600" />
            Actividad Reciente del Equipo
          </h3>
          <span className="text-[10px] text-slate-400 font-bold">Hoy</span>
        </div>
        <div className="divide-y divide-slate-100">
          {recentActivity.map(act => (
            <div key={act.id} className="px-5 py-3 flex items-center gap-3 hover:bg-slate-50 transition-colors">
              <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center shrink-0">
                <User className="w-4 h-4" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-slate-800">{act.action}</span>
                  <span className="text-[10px] text-slate-400">por {act.user}</span>
                </div>
                <p className="text-[11px] text-slate-500 truncate">{act.detail}</p>
              </div>
              <span className="text-[10px] font-mono text-slate-400 shrink-0">{act.timestamp}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
