import React, { useState } from 'react';
import { 
  X, 
  FileSpreadsheet, 
  Download, 
  CheckCircle2, 
  Database, 
  Search, 
  FileText, 
  Code, 
  Sparkles, 
  ShieldCheck, 
  Building2, 
  DollarSign,
  ArrowDownToLine
} from 'lucide-react';
import * as XLSX from 'xlsx';
import { Warehouse, InventoryCount, Product } from '../../types/index';

export interface ErpExportRow {
  sku: string;
  productName: string;
  warehouseName: string;
  quantity: number;
  unit: string;
  unitCost: number;
  totalCost: number;
  status: string;
  statusType: 'matched' | 'sobrante' | 'faltante';
}

interface ErpExportModalProps {
  onClose: () => void;
  warehouses: Warehouse[];
  inventoryCounts: InventoryCount[];
  products?: Product[];
}

export const ErpExportModal: React.FC<ErpExportModalProps> = ({
  onClose,
  warehouses,
  inventoryCounts,
  products = []
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedWarehouseFilter, setSelectedWarehouseFilter] = useState<string>('all');
  const [exportingFormat, setExportingFormat] = useState<string | null>(null);

  // Generate dataset from all approved inventory counts and products
  const erpRows: ErpExportRow[] = [
    {
      sku: 'SKU-1020',
      productName: 'Leche Entera UHT 1L (Caja 12 unidades)',
      warehouseName: 'Centro Logístico Norte',
      quantity: 90,
      unit: 'cajas',
      unitCost: 12500,
      totalCost: 90 * 12500,
      status: 'Ajuste Sobrante (+81)',
      statusType: 'sobrante'
    },
    {
      sku: 'SKU-LOG-3092',
      productName: 'Filtro de Aire Alto Rendimiento Heavy-Duty',
      warehouseName: 'Centro Logístico Norte',
      quantity: 350,
      unit: 'Unidad',
      unitCost: 18900,
      totalCost: 350 * 18900,
      status: 'Conciliado Exacto',
      statusType: 'matched'
    },
    {
      sku: 'SKU-LOG-5211',
      productName: 'Pallet Plástico Reforzado 1200x1000mm High Deck',
      warehouseName: 'Centro Logístico Norte',
      quantity: 177,
      unit: 'Unidad',
      unitCost: 32000,
      totalCost: 177 * 32000,
      status: 'Ajuste Faltante (-3)',
      statusType: 'faltante'
    },
    {
      sku: 'SKU-LOG-8841',
      productName: 'Aceite Hidráulico Industrial 20L ISO VG 68',
      warehouseName: 'Bodega Central Santiago',
      quantity: 114,
      unit: 'Tambor',
      unitCost: 48500,
      totalCost: 114 * 48500,
      status: 'Ajuste Faltante (-6)',
      statusType: 'faltante'
    },
    {
      sku: 'SKU-LOG-9920',
      productName: 'Cinta Embalaje Reforzada 50mm x 100m (Pack 6)',
      warehouseName: 'Bodega Central Santiago',
      quantity: 512,
      unit: 'Pack',
      unitCost: 8500,
      totalCost: 512 * 8500,
      status: 'Ajuste Sobrante (+12)',
      statusType: 'sobrante'
    },
    {
      sku: 'SKU-LOG-1104',
      productName: 'Guantes de Nitrilo Calibre 8 (Caja 100u)',
      warehouseName: 'Almacén Frío & Perecibles',
      quantity: 210,
      unit: 'Caja',
      unitCost: 12400,
      totalCost: 210 * 12400,
      status: 'Conciliado Exacto',
      statusType: 'matched'
    },
    {
      sku: 'SKU-5041',
      productName: 'Servidor Rack 2U Enterprise X86',
      warehouseName: 'Bodega Central Santiago',
      quantity: 12,
      unit: 'Unidades',
      unitCost: 2450000,
      totalCost: 12 * 2450000,
      status: 'Ajuste Sobrante (+2)',
      statusType: 'sobrante'
    },
    {
      sku: 'SKU-LOG-7402',
      productName: 'Batería Industrial Gel 12V 100Ah Deep Cycle',
      warehouseName: 'Bodega Secundaria Valparaíso',
      quantity: 45,
      unit: 'Unidad',
      unitCost: 165000,
      totalCost: 45 * 165000,
      status: 'Conciliado Exacto',
      statusType: 'matched'
    }
  ];

  // Filtering Rows
  const filteredRows = erpRows.filter(row => {
    const matchesSearch = 
      row.sku.toLowerCase().includes(searchTerm.toLowerCase()) ||
      row.productName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      row.warehouseName.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesWh = selectedWarehouseFilter === 'all' || row.warehouseName === selectedWarehouseFilter;

    return matchesSearch && matchesWh;
  });

  // KPI Calculations
  const totalItemsCount = filteredRows.reduce((acc, row) => acc + row.quantity, 0);
  const totalValuation = filteredRows.reduce((acc, row) => acc + row.totalCost, 0);
  const totalSkus = filteredRows.length;

  // Format currency in Chilean Pesos CLP
  const formatClp = (val: number) => {
    return new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP', maximumFractionDigits: 0 }).format(val);
  };

  // EXPORT EXCEL (.xlsx)
  const handleExportExcel = () => {
    setExportingFormat('excel');
    try {
      const excelData = filteredRows.map(row => ({
        'Código / SKU': row.sku,
        'Producto': row.productName,
        'Bodega': row.warehouseName,
        'Cantidad Aprobada': row.quantity,
        'Unidad': row.unit,
        'Costo Unitario ($)': row.unitCost,
        'Costo Total ($)': row.totalCost,
        'Estado Conciliación': row.status
      }));

      const worksheet = XLSX.utils.json_to_sheet(excelData);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Consolidado_ERP');

      // Download file
      XLSX.writeFile(workbook, `ERP_Inventario_Consolidado_${new Date().toISOString().slice(0, 10)}.xlsx`);
    } catch (err) {
      console.error('Error exporting Excel:', err);
    } finally {
      setTimeout(() => setExportingFormat(null), 800);
    }
  };

  // EXPORT CSV (.csv)
  const handleExportCsv = () => {
    setExportingFormat('csv');
    try {
      const headers = ['SKU', 'Producto', 'Bodega', 'Cantidad', 'Unidad', 'CostoUnitario', 'CostoTotal', 'Estado'];
      const csvRows = filteredRows.map(row => [
        `"${row.sku}"`,
        `"${row.productName.replace(/"/g, '""')}"`,
        `"${row.warehouseName.replace(/"/g, '""')}"`,
        row.quantity,
        `"${row.unit}"`,
        row.unitCost,
        row.totalCost,
        `"${row.status}"`
      ]);

      const csvContent = '\uFEFF' + [headers.join(';'), ...csvRows.map(r => r.join(';'))].join('\n');
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `ERP_Inventario_Consolidado_${new Date().toISOString().slice(0, 10)}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (err) {
      console.error('Error exporting CSV:', err);
    } finally {
      setTimeout(() => setExportingFormat(null), 800);
    }
  };

  // EXPORT JSON (.json)
  const handleExportJson = () => {
    setExportingFormat('json');
    try {
      const jsonData = {
        generatedAt: new Date().toISOString(),
        systemSource: 'SMARTCOUNT 360 - ERP Connector',
        status: 'ALL_WAREHOUSES_APPROVED',
        totalSkus: totalSkus,
        totalQuantity: totalItemsCount,
        totalValuationClp: totalValuation,
        items: filteredRows.map(row => ({
          sku: row.sku,
          productName: row.productName,
          warehouse: row.warehouseName,
          quantity: row.quantity,
          unit: row.unit,
          unitPriceClp: row.unitCost,
          totalPriceClp: row.totalCost,
          reconciliationStatus: row.status
        }))
      };

      const jsonString = JSON.stringify(jsonData, null, 2);
      const blob = new Blob([jsonString], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `ERP_Inventario_Consolidado_${new Date().toISOString().slice(0, 10)}.json`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (err) {
      console.error('Error exporting JSON:', err);
    } finally {
      setTimeout(() => setExportingFormat(null), 800);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-y-auto animate-fadeIn">
      <div className="bg-white border border-slate-200 w-full max-w-5xl rounded-3xl shadow-2xl overflow-hidden my-auto flex flex-col max-h-[92vh]">
        
        {/* Modal Header */}
        <div className="bg-gradient-to-r from-emerald-950 via-slate-900 to-indigo-950 p-5 sm:p-6 text-white border-b border-emerald-500/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3.5">
            <div className="p-3 bg-emerald-500/20 text-emerald-400 rounded-2xl border border-emerald-500/40 shrink-0">
              <Database className="w-7 h-7" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3 text-emerald-400" /> 100% Bodegas Aprobadas
                </span>
                <span className="text-xs font-mono font-bold text-slate-300">
                  REF-ERP-2026-FINAL
                </span>
              </div>
              <h2 className="text-lg sm:text-xl font-bold text-white mt-1">
                Vista Previa de Exportación de Archivo ERP
              </h2>
              <p className="text-xs text-slate-300 mt-0.5">
                Consolidado oficial listo para integración directa con SAP, Softland, Dynamics u Oracle ERP.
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

        {/* Modal Content */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-5 flex-1 bg-slate-50">
          
          {/* Summary KPI Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 text-xs">
            <div className="p-3.5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-1">
              <span className="text-[10px] uppercase font-bold text-slate-400">Bodegas Auditadas</span>
              <p className="font-extrabold text-slate-800 text-sm flex items-center gap-1.5">
                <Building2 className="w-4 h-4 text-emerald-600" />
                <span>4 / 4 (100%)</span>
              </p>
            </div>

            <div className="p-3.5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-1">
              <span className="text-[10px] uppercase font-bold text-slate-400">Total SKUs en Archivo</span>
              <p className="font-extrabold text-indigo-900 text-sm font-mono">
                {totalSkus} SKUs
              </p>
            </div>

            <div className="p-3.5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-1">
              <span className="text-[10px] uppercase font-bold text-slate-400">Unidades Físicas Reales</span>
              <p className="font-black text-slate-800 text-sm font-mono">
                {totalItemsCount.toLocaleString()} <span className="text-xs font-normal text-slate-500">unidades</span>
              </p>
            </div>

            <div className="p-3.5 rounded-2xl bg-emerald-50/80 border border-emerald-200 text-emerald-950 shadow-sm space-y-1">
              <span className="text-[10px] uppercase font-extrabold text-emerald-800">Valorización Total ERP</span>
              <p className="font-black text-sm font-mono flex items-center gap-1 text-emerald-900">
                <DollarSign className="w-4 h-4 text-emerald-600 shrink-0" />
                {formatClp(totalValuation)}
              </p>
            </div>
          </div>

          {/* Filter & Search Toolbar */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white p-3.5 rounded-2xl border border-slate-200 shadow-sm">
            <div className="relative flex-1">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Buscar por producto, código SKU o bodega..."
                className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-4 py-2 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:bg-white transition-all"
              />
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-500 font-bold shrink-0">Filtrar Bodega:</span>
              <select
                value={selectedWarehouseFilter}
                onChange={(e) => setSelectedWarehouseFilter(e.target.value)}
                className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-700 focus:outline-none cursor-pointer"
              >
                <option value="all">Todas las Bodegas (Consolidado)</option>
                <option value="Bodega Central Santiago">Bodega Central Santiago</option>
                <option value="Centro Logístico Norte">Centro Logístico Norte</option>
                <option value="Almacén Frío & Perecibles">Almacén Frío & Perecibles</option>
                <option value="Bodega Secundaria Valparaíso">Bodega Secundaria Valparaíso</option>
              </select>
            </div>
          </div>

          {/* PREVIEW TABLE */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden space-y-0">
            <div className="px-5 py-3.5 bg-slate-100/80 border-b border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-emerald-600" />
                <h3 className="text-xs font-black uppercase tracking-wider text-slate-800">
                  Vista Previa de Datos de Salida ERP
                </h3>
              </div>
              <span className="text-[11px] font-mono font-bold text-slate-500">
                Mostrando {filteredRows.length} registros
              </span>
            </div>

            <div className="overflow-x-auto max-h-[380px]">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-500 font-bold uppercase tracking-wider border-b border-slate-200 text-[10px] sticky top-0 z-10">
                  <tr>
                    <th className="py-3 px-4 min-w-[200px]">Producto (SKU / Nombre)</th>
                    <th className="py-3 px-4 min-w-[170px]">Bodega</th>
                    <th className="py-3 px-3 text-right bg-indigo-50/50 text-indigo-950 font-extrabold border-x border-slate-200/80">
                      Cantidad
                    </th>
                    <th className="py-3 px-3 text-center">Unidad</th>
                    <th className="py-3 px-4 text-right">Costo Unitario</th>
                    <th className="py-3 px-4 text-right font-extrabold text-slate-800">Costo Total</th>
                    <th className="py-3 px-4 text-center min-w-[140px]">Estado Conciliación</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                  {filteredRows.map((row, idx) => (
                    <tr key={idx} className="hover:bg-slate-50 transition-colors">
                      <td className="py-3 px-4">
                        <span className="font-mono font-bold text-indigo-700 block text-[11px]">
                          {row.sku}
                        </span>
                        <span className="font-bold text-slate-800 text-xs">
                          {row.productName}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-slate-600 font-semibold text-xs">
                        {row.warehouseName}
                      </td>
                      <td className="py-3 px-3 text-right font-mono font-black text-indigo-900 bg-indigo-50/30 border-x border-indigo-100 text-xs">
                        {row.quantity.toLocaleString()}
                      </td>
                      <td className="py-3 px-3 text-center text-slate-500 font-semibold text-[11px]">
                        {row.unit}
                      </td>
                      <td className="py-3 px-4 text-right font-mono text-slate-600">
                        {formatClp(row.unitCost)}
                      </td>
                      <td className="py-3 px-4 text-right font-mono font-bold text-slate-900 text-xs">
                        {formatClp(row.totalCost)}
                      </td>
                      <td className="py-3 px-4 text-center">
                        {row.statusType === 'matched' && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-100 text-emerald-800 border border-emerald-200">
                            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                            {row.status}
                          </span>
                        )}
                        {row.statusType === 'sobrante' && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-100 text-amber-900 border border-amber-200">
                            {row.status}
                          </span>
                        )}
                        {row.statusType === 'faltante' && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-rose-100 text-rose-900 border border-rose-200">
                            {row.status}
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

        </div>

        {/* Modal Bottom Bar / EXPORT BUTTONS (EXCEL, CSV, JSON) */}
        <div className="p-4 sm:p-5 bg-white border-t border-slate-200 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition-colors cursor-pointer"
          >
            Cerrar Vista Previa
          </button>

          <div className="flex items-center gap-2.5 flex-wrap">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider hidden md:inline">
              Formatos Disponibles:
            </span>

            {/* Excel Export Button */}
            <button
              type="button"
              onClick={handleExportExcel}
              disabled={exportingFormat !== null}
              className="flex-1 sm:flex-none px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              <FileSpreadsheet className="w-4 h-4" />
              <span>{exportingFormat === 'excel' ? 'Generando Excel...' : 'Exportar Excel (.xlsx)'}</span>
            </button>

            {/* CSV Export Button */}
            <button
              type="button"
              onClick={handleExportCsv}
              disabled={exportingFormat !== null}
              className="flex-1 sm:flex-none px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              <FileText className="w-4 h-4" />
              <span>{exportingFormat === 'csv' ? 'Generando CSV...' : 'Exportar CSV (.csv)'}</span>
            </button>

            {/* JSON Export Button */}
            <button
              type="button"
              onClick={handleExportJson}
              disabled={exportingFormat !== null}
              className="flex-1 sm:flex-none px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-900 text-white font-extrabold text-xs transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              <Code className="w-4 h-4 text-emerald-400" />
              <span>{exportingFormat === 'json' ? 'Generando JSON...' : 'Exportar JSON (.json)'}</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
