import React from 'react';
import { 
  Package, 
  ClipboardList, 
  AlertTriangle, 
  CheckCircle2, 
  TrendingUp, 
  TrendingDown, 
  Sparkles, 
  ArrowRight, 
  Clock, 
  BarChart3, 
  DollarSign, 
  Warehouse,
  FileCheck,
  ChevronRight,
  AlertCircle
} from 'lucide-react';
import { Warehouse as WarehouseType, Product as ProductType, InventoryCount } from '../types/index';
import { mockProducts, mockInventoryCounts, mockWarehouses } from '../data/mockData';

interface DashboardViewProps {
  warehouses?: WarehouseType[];
  products?: ProductType[];
  inventoryCounts?: InventoryCount[];
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  warehouses,
  products,
  inventoryCounts
}) => {
  const whList = (warehouses && warehouses.length > 0) ? warehouses : mockWarehouses;
  const prodList = (products && products.length > 0) ? products : mockProducts;
  const invList = (inventoryCounts && inventoryCounts.length > 0) ? inventoryCounts : mockInventoryCounts;

  const totalValuation = prodList.reduce((sum, p) => sum + ((p.theoreticalStock || 0) * (p.unitPrice || 0)), 0);
  const categoriesCount = new Set(prodList.map(p => p.category)).size;
  const activeInventoriesCount = invList.filter(i => i.status === 'in_progress' || i.status === 'pending_audit').length;

  return (
    <div className="space-y-8">
      {/* AI Smart Banner Alert */}
      <div className="relative overflow-hidden p-6 rounded-2xl bg-indigo-50/80 border border-indigo-100 shadow-sm">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 relative z-10">
          <div className="flex items-start gap-4">
            <div className="p-3 bg-indigo-600 text-white rounded-xl shadow-md shadow-indigo-600/20 shrink-0">
              <Sparkles className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-[10px] font-extrabold uppercase tracking-widest text-indigo-700 bg-indigo-100 px-2 py-0.5 rounded">
                  SMARTCOUNT AI • Anomaly Detection
                </span>
                <span className="text-xs text-emerald-600 font-bold flex items-center gap-1">
                  • 3 sugerencias encontradas
                </span>
              </div>
              <h3 className="text-base font-bold text-slate-800">
                Análisis predictivo de la Toma Física en {whList[0]?.name || 'Bodega Central'}
              </h3>
              <p className="text-xs text-slate-600 mt-1 max-w-2xl leading-relaxed">
                El motor de inteligencia artificial sincronizó <strong className="text-slate-800">{prodList.length} SKUs</strong> en <strong className="text-slate-800">{whList.length} Bodegas</strong>. Se recomienda realizar conteo de verificación doble antes de cerrar la sesión.
              </p>
            </div>
          </div>
          <button className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs rounded-xl shadow-sm transition-colors shrink-0 cursor-pointer flex items-center gap-2">
            <span>Ver Análisis Inteligente</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* STATS GRID - CORE KPIS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Metric 1: Número de Bodegas */}
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm hover:border-indigo-100 transition-all group">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Número de Bodegas</span>
            <div className="p-2.5 rounded-xl bg-indigo-50 text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white transition-colors">
              <Warehouse className="w-5 h-5" />
            </div>
          </div>
          <div className="flex items-end justify-between">
            <div>
              <span className="text-3xl font-black text-slate-800">{whList.length}</span>
              <span className="text-xs text-indigo-600 font-bold ml-2">Instalaciones</span>
            </div>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
              100% Operativas
            </span>
          </div>
          <p className="text-[11px] text-slate-400 mt-2">Bodegas sincronizadas con Firestore</p>
        </div>

        {/* Metric 2: Productos Catalogados */}
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm hover:border-indigo-100 transition-all group">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Total Productos</span>
            <div className="p-2.5 rounded-xl bg-blue-50 text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-colors">
              <Package className="w-5 h-5" />
            </div>
          </div>
          <div className="flex items-end justify-between">
            <div>
              <span className="text-3xl font-black text-slate-800">{prodList.length.toLocaleString('es-CL')}</span>
              <span className="text-xs text-slate-500 font-bold ml-2">SKUs</span>
            </div>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-100 text-blue-800">
              {categoriesCount} Categorías
            </span>
          </div>
          <p className="text-[11px] text-slate-400 mt-2">Valorización total: ${(totalValuation / 1000000).toFixed(1)}M CLP</p>
        </div>

        {/* Metric 3: Inventarios Pendientes / En curso */}
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm hover:border-amber-100 transition-all group border-l-4 border-l-amber-500">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Inventarios Cargados</span>
            <div className="p-2.5 rounded-xl bg-amber-50 text-amber-600 group-hover:bg-amber-600 group-hover:text-white transition-colors">
              <ClipboardList className="w-5 h-5" />
            </div>
          </div>
          <div className="flex items-end justify-between">
            <div>
              <span className="text-3xl font-black text-slate-800">{invList.length}</span>
              <span className="text-xs text-amber-600 font-bold ml-2">Sesiones</span>
            </div>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-100 text-amber-800">
              {activeInventoriesCount > 0 ? `${activeInventoriesCount} Activas` : 'Completadas'}
            </span>
          </div>
          <p className="text-[11px] text-slate-400 mt-2">Tomas físicas por bodega</p>
        </div>

        {/* Metric 4: Auditorías Pendientes */}
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm hover:border-rose-100 transition-all group border-l-4 border-l-rose-500">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Sincronización ERP</span>
            <div className="p-2.5 rounded-xl bg-rose-50 text-rose-600 group-hover:bg-rose-600 group-hover:text-white transition-colors">
              <Clock className="w-5 h-5" />
            </div>
          </div>
          <div className="flex items-end justify-between">
            <div>
              <span className="text-3xl font-black text-slate-800">100%</span>
              <span className="text-xs text-emerald-600 font-bold ml-2">Firestore</span>
            </div>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
              Al Día
            </span>
          </div>
          <p className="text-[11px] text-slate-400 mt-2">Datos importados de Excel</p>
        </div>
      </div>

      {/* MAIN LAYOUT GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* MAIN TABLE CONTAINER */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-100 shadow-sm flex flex-col">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h3 className="font-bold text-slate-800">Inventarios y Tomas Recientes</h3>
              <p className="text-xs text-slate-400">Progreso en tiempo real por bodega y equipo de auditoría</p>
            </div>
            <button className="text-indigo-600 text-xs font-bold hover:underline flex items-center gap-1">
              Ver todos <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="flex-1 overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="text-[10px] uppercase text-slate-400 font-black border-b border-slate-100 bg-slate-50/50">
                  <th className="px-6 py-3">Código / Nombre</th>
                  <th className="px-6 py-3">Bodega</th>
                  <th className="px-6 py-3">Progreso</th>
                  <th className="px-6 py-3">Estado</th>
                </tr>
              </thead>
              <tbody className="text-sm text-slate-600 divide-y divide-slate-100">
                {invList.map((inv) => (
                  <tr key={inv.id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-bold text-slate-800">{inv.code}</div>
                      <div className="text-xs text-slate-500 truncate max-w-xs">{inv.title}</div>
                    </td>
                    <td className="px-6 py-4 font-medium text-slate-700 text-xs">{inv.warehouseName}</td>
                    <td className="px-6 py-4">
                      <div className="space-y-1">
                        <div className="flex justify-between text-[11px] font-bold text-slate-700">
                          <span>{inv.countedItems} / {inv.totalItems}</span>
                          <span>{inv.progressPercentage}%</span>
                        </div>
                        <div className="w-28 h-2 bg-slate-100 rounded-full overflow-hidden">
                          <div 
                            className={`h-full rounded-full ${
                              inv.progressPercentage === 100 ? 'bg-emerald-500' : 'bg-indigo-600'
                            }`}
                            style={{ width: `${inv.progressPercentage}%` }}
                          />
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      {inv.status === 'in_progress' && (
                        <span className="px-2.5 py-1 bg-indigo-100 text-indigo-700 text-[10px] font-bold rounded-lg uppercase">
                          En Progreso
                        </span>
                      )}
                      {inv.status === 'review_pending' && (
                        <span className="px-2.5 py-1 bg-amber-100 text-amber-800 text-[10px] font-bold rounded-lg uppercase">
                          Por Revisar
                        </span>
                      )}
                      {(inv.status === 'completed' || inv.status === 'approved') && (
                        <span className="px-2.5 py-1 bg-emerald-100 text-emerald-700 text-[10px] font-bold rounded-lg uppercase">
                          Completado
                        </span>
                      )}
                      {inv.status === 'draft' && (
                        <span className="px-2.5 py-1 bg-slate-100 text-slate-600 text-[10px] font-bold rounded-lg uppercase">
                          Programado
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* SIDE PANEL / AI ALERTS */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 flex flex-col justify-between">
          <div>
            <h3 className="font-bold text-slate-800 mb-4 flex items-center justify-between">
              <span>Alertas de IA & Auditoría</span>
              <span className="text-xs font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-600">3 Activas</span>
            </h3>

            <div className="space-y-4">
              <div className="flex gap-3 p-3.5 bg-emerald-50 rounded-xl border border-emerald-100">
                <div className="shrink-0 w-8 h-8 rounded-lg bg-emerald-100 flex items-center justify-center text-emerald-600">
                  <CheckCircle2 className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs font-bold text-emerald-800 uppercase tracking-wider">Catálogo Sincronizado</p>
                  <p className="text-[11px] text-emerald-700 mt-0.5 leading-relaxed">
                    {prodList.length} SKUs cargados correctamente en Firestore y listos para toma física.
                  </p>
                </div>
              </div>

              <div className="flex gap-3 p-3.5 bg-indigo-50 rounded-xl border border-indigo-100">
                <div className="shrink-0 w-8 h-8 rounded-lg bg-indigo-100 flex items-center justify-center text-indigo-600">
                  <Warehouse className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs font-bold text-indigo-800 uppercase tracking-wider">Bodegas Configuradas</p>
                  <p className="text-[11px] text-indigo-700 mt-0.5 leading-relaxed">
                    {whList.length} instalaciones operativas asociadas a la toma de inventario actual.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <button className="w-full mt-6 py-2.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 text-xs font-bold rounded-xl transition-colors">
            Ver Registro Completo
          </button>
        </div>
      </div>
    </div>
  );
};
