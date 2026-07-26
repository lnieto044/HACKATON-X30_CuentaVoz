import React, { useState } from 'react';
import { 
  Warehouse, 
  MapPin, 
  User, 
  Package, 
  Plus, 
  Search, 
  SlidersHorizontal, 
  Layers, 
  Play, 
  Building2,
  PieChart,
  ArrowUpRight,
  Edit2,
  Trash2,
  X,
  AlertTriangle
} from 'lucide-react';
import { ShieldCheck } from 'lucide-react';
import { mockWarehouses } from '../data/mockData';
import { Warehouse as WarehouseType } from '../types/index';

interface BodegasViewProps {
  warehouses?: WarehouseType[];
  onAuditWarehouse?: (wh: WarehouseType) => void;
  onStartConteo?: (whData?: any) => void;
}

export const BodegasView: React.FC<BodegasViewProps> = ({ 
  warehouses: propWarehouses, 
  onAuditWarehouse,
  onStartConteo 
}) => {
  const [localWarehouses, setLocalWarehouses] = useState<WarehouseType[]>(mockWarehouses);
  const warehouses = propWarehouses || localWarehouses;
  const setWarehouses = (newWhs: WarehouseType[]) => setLocalWarehouses(newWhs);

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'in_audit' | 'pending_audit'>('all');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingWarehouse, setEditingWarehouse] = useState<WarehouseType | null>(null);
  
  // Delete Confirmation State
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Form Fields
  const [formData, setFormData] = useState({
    name: '',
    code: '',
    location: '',
    manager: '',
    capacityPercentage: 50,
    totalSkus: 0,
    status: 'active' as 'active' | 'in_audit' | 'inactive'
  });

  const [formError, setFormError] = useState('');

  // Search and Filter Logic
  const filteredWarehouses = warehouses.filter(wh => {
    const matchesSearch = 
      wh.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      wh.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      wh.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
      wh.manager.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = 
      statusFilter === 'all' || 
      (statusFilter === 'in_audit' && wh.status === 'in_audit') ||
      (statusFilter === 'active' && wh.status === 'active');

    return matchesSearch && matchesStatus;
  });

  // Dynamic Calculated Metrics
  const totalCount = warehouses.length;
  const avgCapacity = totalCount > 0 
    ? Math.round(warehouses.reduce((acc, curr) => acc + curr.capacityPercentage, 0) / totalCount) 
    : 0;
  const inAuditCount = warehouses.filter(w => w.status === 'in_audit').length;
  const totalSkusSum = warehouses.reduce((acc, curr) => acc + curr.totalSkus, 0);

  // Open Modal for Create
  const handleOpenCreate = () => {
    setEditingWarehouse(null);
    setFormData({
      name: '',
      code: `BOD-0${warehouses.length + 1}`,
      location: '',
      manager: '',
      capacityPercentage: 50,
      totalSkus: 250,
      status: 'active'
    });
    setFormError('');
    setIsModalOpen(true);
  };

  // Open Modal for Edit
  const handleOpenEdit = (wh: WarehouseType) => {
    setEditingWarehouse(wh);
    setFormData({
      name: wh.name,
      code: wh.code,
      location: wh.location,
      manager: wh.manager,
      capacityPercentage: wh.capacityPercentage,
      totalSkus: wh.totalSkus,
      status: wh.status
    });
    setFormError('');
    setIsModalOpen(true);
  };

  // Save (Create or Update)
  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.code.trim() || !formData.location.trim() || !formData.manager.trim()) {
      setFormError('Por favor complete todos los campos obligatorios.');
      return;
    }

    if (editingWarehouse) {
      // Edit Existing
      setWarehouses(warehouses.map(wh => 
        wh.id === editingWarehouse.id 
          ? {
              ...wh,
              name: formData.name,
              code: formData.code,
              location: formData.location,
              manager: formData.manager,
              capacityPercentage: formData.capacityPercentage,
              totalSkus: formData.totalSkus,
              status: formData.status
            }
          : wh
      ));
    } else {
      // Create New
      const newWarehouse: WarehouseType = {
        id: `wh-${Date.now()}`,
        name: formData.name,
        code: formData.code,
        location: formData.location,
        manager: formData.manager,
        capacityPercentage: formData.capacityPercentage,
        totalSkus: formData.totalSkus,
        lastAuditDate: new Date().toISOString().split('T')[0],
        status: formData.status
      };
      setWarehouses([newWarehouse, ...warehouses]);
    }

    setIsModalOpen(false);
  };

  // Confirm Delete
  const handleDeleteConfirm = () => {
    if (deletingId) {
      setWarehouses(warehouses.filter(w => w.id !== deletingId));
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Summary Banner Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold shrink-0">
            <Building2 className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Instalaciones</p>
            <p className="text-2xl font-black text-slate-800">{totalCount} Bodegas</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold shrink-0">
            <PieChart className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Ocupación Promedio</p>
            <p className="text-2xl font-black text-slate-800">{avgCapacity}%</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4 border-l-4 border-l-amber-500">
          <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold shrink-0">
            <Warehouse className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Tomas en Ejecución</p>
            <p className="text-2xl font-black text-slate-800">{inAuditCount} Bodegas</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold shrink-0">
            <Package className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total SKUs Almacenados</p>
            <p className="text-2xl font-black text-slate-800">{totalSkusSum.toLocaleString()} SKUs</p>
          </div>
        </div>
      </div>

      {/* Filter and Control Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        <div className="flex flex-1 items-center gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Buscar por nombre, código de bodega, dirección o encargado..."
              className="w-full bg-slate-50 border border-slate-200 rounded-lg pl-9 pr-4 py-2 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:bg-white transition-all"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as any)}
            className="bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs font-medium text-slate-700 focus:outline-none cursor-pointer"
          >
            <option value="all">Todos los Estados</option>
            <option value="active">Operativas</option>
            <option value="in_audit">En Toma Física</option>
            <option value="pending_audit">Pendiente de Auditoría</option>
          </select>
        </div>

        <button 
          onClick={handleOpenCreate}
          className="flex items-center justify-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs rounded-lg shadow-sm transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Registrar Nueva Bodega</span>
        </button>
      </div>

      {/* Warehouses Grid Cards */}
      {filteredWarehouses.length === 0 ? (
        <div className="bg-white p-12 text-center rounded-2xl border border-slate-100 space-y-3">
          <div className="w-12 h-12 bg-slate-100 text-slate-400 rounded-2xl flex items-center justify-center mx-auto">
            <Warehouse className="w-6 h-6" />
          </div>
          <h4 className="text-sm font-bold text-slate-700">No se encontraron instalaciones</h4>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            Intente ajustar los términos de búsqueda o el filtro de estado seleccionado.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredWarehouses.map((wh) => (
            <div 
              key={wh.id} 
              className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:border-slate-200 transition-all space-y-5 flex flex-col justify-between group relative"
            >
              <div>
                {/* Card Header */}
                <div className="flex items-start justify-between gap-3 mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 font-bold shrink-0">
                      <Building2 className="w-6 h-6" />
                    </div>
                    <div>
                      <span className="text-[10px] font-mono font-bold text-indigo-700 uppercase bg-indigo-100 px-2 py-0.5 rounded">
                        {wh.code}
                      </span>
                      <h3 className="text-base font-bold text-slate-800 mt-1">{wh.name}</h3>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className={`px-2.5 py-1 rounded-lg text-[10px] font-extrabold uppercase tracking-wider ${
                      wh.status === 'pending_audit'
                        ? 'bg-indigo-100 text-indigo-900 border border-indigo-300 animate-pulse'
                        : wh.status === 'in_audit' 
                        ? 'bg-amber-100 text-amber-800 border border-amber-200' 
                        : 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                    }`}>
                      {wh.status === 'pending_audit' 
                        ? 'Pendiente de Auditoría' 
                        : wh.status === 'in_audit' 
                        ? 'Toma Física en Curso' 
                        : 'Operativa'}
                    </span>

                    {/* Edit & Delete Action Buttons */}
                    <button
                      onClick={() => handleOpenEdit(wh)}
                      className="p-1.5 rounded-lg bg-slate-50 hover:bg-indigo-50 text-slate-400 hover:text-indigo-600 transition-colors cursor-pointer"
                      title="Editar bodega"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => setDeletingId(wh.id)}
                      className="p-1.5 rounded-lg bg-slate-50 hover:bg-rose-50 text-slate-400 hover:text-rose-600 transition-colors cursor-pointer"
                      title="Eliminar bodega"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Info Rows */}
                <div className="space-y-2 text-xs text-slate-600 mb-5">
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-slate-400 shrink-0" />
                    <span className="truncate">{wh.location}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <User className="w-4 h-4 text-slate-400 shrink-0" />
                    <span>Encargado: <strong className="text-slate-800">{wh.manager}</strong></span>
                  </div>
                </div>

                {/* Capacity Progress Bar */}
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 space-y-2">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-500 font-bold flex items-center gap-1.5">
                      <Layers className="w-3.5 h-3.5 text-indigo-600" /> Nivel de Ocupación
                    </span>
                    <span className="font-bold text-slate-800">{wh.capacityPercentage}%</span>
                  </div>
                  <div className="w-full h-2.5 bg-slate-200/80 rounded-full overflow-hidden">
                    <div 
                      className={`h-full rounded-full transition-all duration-300 ${
                        wh.capacityPercentage > 85 ? 'bg-amber-500' : 'bg-indigo-600'
                      }`}
                      style={{ width: `${wh.capacityPercentage}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-[11px] text-slate-500 pt-1">
                    <span>Total SKUs: <strong className="text-slate-800">{wh.totalSkus.toLocaleString()}</strong></span>
                    <span>Última Auditoría: <strong className="text-slate-800">{wh.lastAuditDate}</strong></span>
                  </div>
                </div>
              </div>

              {/* Actions Footer */}
              <div className="flex items-center gap-3 pt-4 border-t border-slate-100">
                <button className="flex-1 py-2 px-3 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 cursor-pointer">
                  <span>Ver Mapa / Ubicaciones</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
                {wh.status === 'pending_audit' ? (
                  <button 
                    onClick={() => {
                      if (onAuditWarehouse) onAuditWarehouse(wh);
                    }}
                    className="py-2 px-4 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition-colors flex items-center justify-center gap-1.5 shadow-sm cursor-pointer"
                  >
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>Auditar Toma</span>
                  </button>
                ) : (
                  <button 
                    onClick={() => {
                      if (onStartConteo) onStartConteo(wh);
                    }}
                    className="py-2 px-4 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 shadow-sm cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5" />
                    <span>Iniciar Toma</span>
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* CREATE / EDIT MODAL DIALOG */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl border border-slate-100 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            {/* Modal Header */}
            <div className="px-6 py-4 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-indigo-100 text-indigo-700 rounded-lg">
                  <Building2 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-800">
                    {editingWarehouse ? 'Editar Instalación de Bodega' : 'Registrar Nueva Bodega'}
                  </h3>
                  <p className="text-xs text-slate-500">
                    {editingWarehouse ? 'Actualice los datos generales y parámetros' : 'Ingrese los datos para dar de alta la instalación'}
                  </p>
                </div>
              </div>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-200/60 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSave} className="p-6 space-y-4">
              {formError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-100 flex items-center gap-2 text-xs text-rose-700">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Nombre de Bodega *</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Ej. Centro Logístico Sur"
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-indigo-500 focus:bg-white"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Código Interno *</label>
                  <input
                    type="text"
                    required
                    value={formData.code}
                    onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                    placeholder="Ej. BOD-05"
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs font-mono text-slate-800 focus:outline-none focus:border-indigo-500 focus:bg-white"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">Ubicación / Dirección *</label>
                <input
                  type="text"
                  required
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  placeholder="Ej. Av. Américo Vespucio 1200, San Bernardo"
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-indigo-500 focus:bg-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Encargado Responsable *</label>
                  <input
                    type="text"
                    required
                    value={formData.manager}
                    onChange={(e) => setFormData({ ...formData, manager: e.target.value })}
                    placeholder="Ej. Gonzalo Espinoza"
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-indigo-500 focus:bg-white"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Estado Operativo</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-indigo-500 focus:bg-white"
                  >
                    <option value="active">Operativa</option>
                    <option value="in_audit">Toma Física en Curso</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 pt-1">
                <div className="space-y-1">
                  <div className="flex justify-between text-xs font-bold text-slate-700">
                    <span>Capacidad Ocupada</span>
                    <span>{formData.capacityPercentage}%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={formData.capacityPercentage}
                    onChange={(e) => setFormData({ ...formData, capacityPercentage: Number(e.target.value) })}
                    className="w-full accent-indigo-600 cursor-pointer"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Cantidad Estimada SKUs</label>
                  <input
                    type="number"
                    min="0"
                    value={formData.totalSkus}
                    onChange={(e) => setFormData({ ...formData, totalSkus: Number(e.target.value) })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-indigo-500 focus:bg-white"
                  />
                </div>
              </div>

              {/* Modal Footer */}
              <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs transition-colors shadow-sm cursor-pointer"
                >
                  {editingWarehouse ? 'Guardar Cambios' : 'Crear Bodega'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION DIALOG */}
      {deletingId && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl border border-slate-100 p-6 space-y-4">
            <div className="flex items-center gap-3 text-rose-600">
              <div className="p-3 bg-rose-100 rounded-xl">
                <Trash2 className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-800">Confirmar Eliminación</h3>
                <p className="text-xs text-slate-500">Esta acción desvinculará la instalación del catálogo.</p>
              </div>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed bg-slate-50 p-3 rounded-xl border border-slate-100">
              ¿Está seguro que desea eliminar la bodega <strong>{warehouses.find(w => w.id === deletingId)?.name}</strong>? Los registros históricos asociados se mantendrán almacenados en auditoría.
            </p>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={() => setDeletingId(null)}
                className="px-4 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={handleDeleteConfirm}
                className="px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-semibold text-xs transition-colors shadow-sm cursor-pointer"
              >
                Sí, Eliminar Bodega
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

