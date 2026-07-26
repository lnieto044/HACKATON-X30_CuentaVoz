import React from 'react';
import { 
  BarChart3, 
  Download, 
  Printer, 
  AlertTriangle, 
  Sparkles, 
  Calendar, 
  Building2, 
  DollarSign, 
  PieChart, 
  FileSpreadsheet
} from 'lucide-react';

interface ReportesViewProps {
  onOpenErpModal?: () => void;
  warehouses?: any[];
  products?: any[];
  inventoryCounts?: any[];
}

export const ReportesView: React.FC<ReportesViewProps> = ({ 
  onOpenErpModal,
  warehouses,
  products,
  inventoryCounts
}) => {
  const whList = (warehouses && warehouses.length > 0) ? warehouses : [];
  const prodCount = (products && products.length > 0) ? products.length : 3420;
  const reportCards = [
    {
      title: 'Valorización de Existencias',
      description: 'Informe contable comparativo entre costo teórico de catálogo y valorización real de conteo físico.',
      icon: DollarSign,
      color: 'bg-indigo-50 text-indigo-600',
      badge: 'Mensual'
    },
    {
      title: 'Mermas y Discrepancias Físicas',
      description: 'Detalle de faltantes y sobrantes detectados en bodegas con cálculo de impacto financiero.',
      icon: AlertTriangle,
      color: 'bg-rose-50 text-rose-600',
      badge: 'Crítico'
    },
    {
      title: 'Exactitud de Registro (IRA %)',
      description: 'Métrica corporativa de precisión del inventario desglosada por pasillo, zona y encargado.',
      icon: PieChart,
      color: 'bg-emerald-50 text-emerald-600',
      badge: 'KPI Clave'
    },
    {
      title: 'Auditoría IA de Patrones',
      description: 'Análisis automatizado que detecta anomalías sistemáticas en recepciones y despachos.',
      icon: Sparkles,
      color: 'bg-indigo-50 text-indigo-600',
      badge: 'SMART AI'
    }
  ];

  return (
    <div className="space-y-6">
      {/* Top Controls & Filter Bar */}
      <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-700">
            <Calendar className="w-4 h-4 text-indigo-600" />
            <span>Período:</span>
            <select className="bg-transparent font-medium text-slate-800 focus:outline-none cursor-pointer">
              <option value="jul2026">Julio 2026 (Actual)</option>
              <option value="q3">Tercer Trimestre Q3 2026</option>
              <option value="year">Año 2026 Completo</option>
            </select>
          </div>

          <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-700">
            <Building2 className="w-4 h-4 text-indigo-600" />
            <span>Bodega:</span>
            <select className="bg-transparent font-medium text-slate-800 focus:outline-none cursor-pointer">
              <option value="all">Consolidado General ({whList.length > 0 ? `${whList.length} Bodegas` : '4 Bodegas'})</option>
              {whList.length > 0 ? (
                whList.map(w => (
                  <option key={w.id || w.code} value={w.id || w.code}>{w.name}</option>
                ))
              ) : (
                <>
                  <option value="b1">Bodega Central Santiago</option>
                  <option value="b2">Centro Logístico Norte</option>
                </>
              )}
            </select>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button className="flex items-center gap-2 px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-100 transition-colors">
            <Printer className="w-4 h-4 text-slate-500" />
            <span>Imprimir</span>
          </button>
          <button 
            onClick={() => onOpenErpModal?.()}
            className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs rounded-lg shadow-sm transition-all cursor-pointer"
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>Generar Archivo ERP / Excel</span>
          </button>
        </div>
      </div>

      {/* Report Types Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {reportCards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <div 
              key={idx} 
              className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm hover:border-slate-200 transition-all flex flex-col justify-between space-y-4 group cursor-pointer"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className={`p-3 rounded-xl ${card.color} shrink-0`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-200">
                    {card.badge}
                  </span>
                </div>
                <h3 className="text-sm font-bold text-slate-800 group-hover:text-indigo-600 transition-colors">
                  {card.title}
                </h3>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                  {card.description}
                </p>
              </div>

              <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-indigo-600">
                <span>Generar Informe</span>
                <Download className="w-4 h-4 group-hover:translate-y-0.5 transition-transform" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Visual Analytics Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Variance Distribution Chart */}
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-100 shadow-sm space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-800 flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-indigo-600" />
                Análisis de Variación de Stock (Teórico vs. Físico)
              </h3>
              <p className="text-xs text-slate-500">Distribución de discrepancias por categoría en Julio 2026</p>
            </div>
            <span className="text-xs font-bold text-emerald-700 bg-emerald-100 px-2.5 py-1 rounded-lg">
              94.8% IRA General
            </span>
          </div>

          {/* Bar Chart Visual Representation */}
          <div className="space-y-4 pt-2">
            {[
              { category: 'Insumos Industriales', theoretical: 1200, physical: 1140, pct: 95 },
              { category: 'Repuestos & Filtros', theoretical: 850, physical: 850, pct: 100 },
              { category: 'Empaque & Embalaje', theoretical: 900, physical: 912, pct: 101 },
              { category: 'Seguridad EPP', theoretical: 510, physical: 510, pct: 100 },
            ].map((item, i) => (
              <div key={i} className="space-y-1.5">
                <div className="flex justify-between text-xs font-medium">
                  <span className="text-slate-700 font-semibold">{item.category}</span>
                  <span className="text-slate-500">
                    Teórico: <strong className="text-slate-800">{item.theoretical}</strong> | Físico: <strong className="text-slate-900">{item.physical}</strong> ({item.pct}%)
                  </span>
                </div>
                <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden flex">
                  <div 
                    className={`h-full ${item.pct < 100 ? 'bg-rose-500' : item.pct > 100 ? 'bg-amber-500' : 'bg-emerald-500'}`}
                    style={{ width: `${Math.min(item.pct, 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="p-4 rounded-xl bg-indigo-50/70 border border-indigo-100 text-xs text-indigo-900 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-indigo-600" />
              <span>Diagnóstico IA: La mayor diferencia financiera se concentra en <strong>Insumos Industriales</strong> (-$291.000 CLP).</span>
            </div>
            <button className="text-indigo-700 hover:underline font-bold text-[11px] shrink-0">Ver Audit Trail</button>
          </div>
        </div>

        {/* Top Discrepancies Summary Panel */}
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm space-y-4">
          <h3 className="text-base font-bold text-slate-800 flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-rose-600" />
            Mayores Faltantes Detectados
          </h3>
          <p className="text-xs text-slate-500">Listado de ítems con mayor varianza de costo</p>

          <div className="space-y-3">
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
              <div className="flex justify-between items-start">
                <span className="text-xs font-bold text-slate-800">Aceite Hidráulico ISO VG 68</span>
                <span className="text-xs font-bold font-mono text-rose-600">-$291.000 CLP</span>
              </div>
              <p className="text-[10px] text-slate-500">Faltante: -6 Tambores en Bodega Central Santiago</p>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
              <div className="flex justify-between items-start">
                <span className="text-xs font-bold text-slate-800">Pallet Plástico Reforzado</span>
                <span className="text-xs font-bold font-mono text-rose-600">-$96.000 CLP</span>
              </div>
              <p className="text-[10px] text-slate-500">Faltante: -3 Unidades en Centro Logístico Norte</p>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
              <div className="flex justify-between items-start">
                <span className="text-xs font-bold text-slate-800">Cinta Embalaje Reforzada</span>
                <span className="text-xs font-bold font-mono text-emerald-600">+$102.000 CLP</span>
              </div>
              <p className="text-[10px] text-slate-500">Sobrante: +12 Packs en Bodega Central Santiago</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
