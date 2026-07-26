import React, { useState } from 'react';
import { 
  Package, 
  Search, 
  Plus, 
  Upload, 
  AlertTriangle, 
  CheckCircle2, 
  QrCode, 
  Tag, 
  DollarSign,
  History
} from 'lucide-react';
import { Product } from '../types/index';
import { mockProducts } from '../data/mockData';

interface ProductosViewProps {
  products?: Product[];
}

export const ProductosView: React.FC<ProductosViewProps> = ({ products }) => {
  const productList = (products && products.length > 0) ? products : mockProducts;
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  // Dynamic Metrics
  const totalSkus = productList.length;
  const discrepancySkus = productList.filter(p => {
    const phys = p.physicalStock ?? p.theoreticalStock;
    return phys !== p.theoreticalStock || p.status === 'discrepancy_low' || p.status === 'discrepancy_high';
  }).length;

  const uniqueCategories = Array.from(new Set(productList.map(p => p.category || 'General')));
  const totalValuation = productList.reduce((sum, p) => sum + ((p.theoreticalStock || 0) * (p.unitPrice || 0)), 0);

  // Search & Filter Logic
  const filteredProducts = productList.filter(p => {
    const matchesSearch = !searchTerm.trim() || 
      p.sku.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (p.barcode && p.barcode.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesCategory = selectedCategory === 'all' || p.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  return (
    <div className="space-y-6">
      {/* Top Stats Banner */}
<div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">

  {/* Card */}
  <div className="bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-lg transition-all duration-300 p-6">

    <div className="flex items-start gap-4">

      <div className="w-16 h-16 rounded-2xl bg-indigo-50 flex items-center justify-center shrink-0">
        <Package className="w-8 h-8 text-indigo-600" />
      </div>

      <div className="flex-1 min-w-0">

        <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
          Catálogo SKUs
        </p>

        <h2 className="mt-2 text-4xl font-black text-slate-900 leading-none">
          {totalSkus.toLocaleString('es-CL')}
        </h2>

        <p className="mt-2 text-sm text-slate-500">
          SKUs registrados
        </p>

      </div>

    </div>

  </div>

  {/* Diferencias */}
  <div className="bg-white rounded-2xl border-l-4 border-rose-500 shadow-sm hover:shadow-lg transition-all duration-300 p-6">

    <div className="flex items-start gap-4">

      <div className="w-16 h-16 rounded-2xl bg-rose-50 flex items-center justify-center shrink-0">
        <AlertTriangle className="w-8 h-8 text-rose-600" />
      </div>

      <div className="flex-1 min-w-0">

        <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
          SKUs con diferencias
        </p>

        <h2 className="mt-2 text-4xl font-black text-slate-900 leading-none">
          {discrepancySkus}
        </h2>

        <p className="mt-2 text-sm text-rose-600 font-medium">
          Inconsistencias detectadas
        </p>

      </div>

    </div>

  </div>

  {/* Categorías */}
  <div className="bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-lg transition-all duration-300 p-6">

    <div className="flex items-start gap-4">

      <div className="w-16 h-16 rounded-2xl bg-indigo-50 flex items-center justify-center shrink-0">
        <Tag className="w-8 h-8 text-indigo-600" />
      </div>

      <div className="flex-1 min-w-0">

        <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
          Familias activas
        </p>

        <h2 className="mt-2 text-4xl font-black text-slate-900 leading-none">
          {uniqueCategories.length}
        </h2>

        <p className="mt-2 text-sm text-slate-500">
          Categorías
        </p>

      </div>

    </div>

  </div>

  {/* Valorización */}
  <div className="bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-lg transition-all duration-300 p-6">

    <div className="flex items-start gap-4">

      <div className="w-16 h-16 rounded-2xl bg-emerald-50 flex items-center justify-center shrink-0">
        <DollarSign className="w-8 h-8 text-emerald-600" />
      </div>

      <div className="flex-1 min-w-0">

        <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
          Valorización teórica
        </p>

        <h2 className="mt-2 text-4xl font-black text-slate-900 leading-none">
          ${(totalValuation / 1000000).toFixed(1)}M
        </h2>

        <p className="mt-2 text-sm text-slate-500">
          CLP
        </p>

      </div>

    </div>

  </div>

</div>
      {/* Filter and Control Toolbar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
          <div className="flex flex-1 items-center gap-3">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Buscar por SKU, EAN/Código de Barras o Nombre..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg pl-9 pr-4 py-2 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:bg-white transition-all"
              />
            </div>

            <select 
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs font-medium text-slate-700 focus:outline-none cursor-pointer"
            >
              <option value="all">Todas las Categorías</option>
              {uniqueCategories.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2">
            <button className="flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs rounded-lg shadow-sm transition-all cursor-pointer">
              <Plus className="w-4 h-4" />
              <span>Nuevo Producto</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Products Table */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
            <Package className="w-4 h-4 text-indigo-600" />
            Maestro de Productos y Control de Conteo
          </h3>
          <span className="text-xs text-slate-400 font-medium">Mostrando {filteredProducts.length} de {totalSkus} SKUs</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="text-[10px] uppercase text-slate-400 font-black border-b border-slate-100 bg-slate-50/50">
                <th className="py-3 px-6">Código / EAN</th>
                <th className="py-3 px-6">Descripción del Producto</th>
                <th className="py-3 px-6">Categoría</th>
                <th className="py-3 px-6">Bodega Principal</th>
                <th className="py-3 px-6 text-right">Precio Unit.</th>
                <th className="py-3 px-6 text-right">Teórico</th>
                <th className="py-3 px-6 text-right">Físico</th>
                <th className="py-3 px-6 text-center">Estado AI</th>
                <th className="py-3 px-6 text-center">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs text-slate-600">
              {filteredProducts.map((p) => {
                const phys = p.physicalStock ?? p.theoreticalStock;
                const diff = phys - p.theoreticalStock;
                const whName = p.warehouseName || p.warehouse || 'Bodega Principal';
                const unitName = p.unitOfMeasure || p.unit || 'un';

                return (
                  <tr key={p.id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="py-3.5 px-6 font-mono">
                      <div className="font-bold text-indigo-600">{p.sku}</div>
                      <div className="text-[10px] text-slate-400 flex items-center gap-1">
                        <QrCode className="w-3 h-3 text-slate-400 inline" /> {p.barcode || 'N/A'}
                      </div>
                    </td>
                    <td className="py-3.5 px-6 max-w-xs">
                      <div className="font-bold text-slate-800 truncate">{p.name}</div>
                      <div className="text-[10px] text-slate-400">Unidad: {unitName}</div>
                    </td>
                    <td className="py-3.5 px-6">
                      <span className="px-2.5 py-1 rounded bg-slate-100 text-slate-700 text-[10px] font-semibold">
                        {p.category}
                      </span>
                    </td>
                    <td className="py-3.5 px-6 text-slate-600 font-medium">{whName}</td>
                    <td className="py-3.5 px-6 text-right font-mono font-bold text-slate-800">
                      ${p.unitPrice.toLocaleString('es-CL')}
                    </td>
                    <td className="py-3.5 px-6 text-right font-mono font-medium text-slate-500">
                      {p.theoreticalStock.toLocaleString('es-CL')}
                    </td>
                    <td className="py-3.5 px-6 text-right font-mono font-bold text-slate-800">
                      {phys.toLocaleString('es-CL')}
                    </td>
                    <td className="py-3.5 px-6 text-center">
                      {diff === 0 && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase bg-emerald-100 text-emerald-700">
                          <CheckCircle2 className="w-3 h-3" /> Exacto
                        </span>
                      )}
                      {diff < 0 && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase bg-rose-100 text-rose-700">
                          <AlertTriangle className="w-3 h-3" /> Faltante ({diff})
                        </span>
                      )}
                      {diff > 0 && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase bg-amber-100 text-amber-800">
                          <AlertTriangle className="w-3 h-3" /> Sobrante (+{diff})
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-6 text-center">
                      <button className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100 transition-colors">
                        <History className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
