import { useState } from 'react';
import { LoginView } from './pages/LoginView';
import { ActiveTab, User, InventoryCount, Warehouse, Product, AdminSignature, AuditItem, AdminComment } from './types/index';
import { mockInventoryCounts, mockWarehouses, mockProducts } from './data/mockData';
import { Sidebar } from './components/layout/Sidebar';
import { Header } from './components/layout/Header';
import { DashboardView } from './pages/DashboardView';
import { BodegasView } from './pages/BodegasView';
import { ProductosView } from './pages/ProductosView';
import { InventariosView } from './pages/InventariosView';
import { ReportesView } from './pages/ReportesView';
import { EjecucionConteoView } from './pages/EjecucionConteoView';
import { ConfiguracionSistemaView } from './pages/ConfiguracionSistemaView';
import { AdminAuditModal } from './components/modals/AdminAuditModal';
import { ErpExportModal } from './components/modals/ErpExportModal';
import { LogoutConfirmModal } from './components/modals/LogoutConfirmModal';
import { InicioView } from './pages/InicioView';
import { PerfilView } from './pages/PerfilView';
import { AprobacionesView } from './pages/AprobacionesView';

export default function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  const [collapsed, setCollapsed] = useState(false);
  const [activeSession, setActiveSession] = useState<any>(null);
  const [inventoryCounts, setInventoryCounts] = useState<InventoryCount[]>(mockInventoryCounts);
  const [warehouses, setWarehouses] = useState<Warehouse[]>(mockWarehouses);
  const [products, setProducts] = useState<Product[]>(mockProducts);
  const [selectedAuditInventory, setSelectedAuditInventory] = useState<InventoryCount | null>(null);
  const [isErpModalOpen, setIsErpModalOpen] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  const allWarehousesApproved = warehouses.every(
    wh => wh.status === 'active' || wh.status === 'approved'
  ) && inventoryCounts.every(
    inv => inv.status === 'approved' || inv.status === 'completed' || inv.status === 'draft'
  );

  const handleLogin = (user: User) => {
    setCurrentUser(user);
    setActiveTab(user.role === 'auxiliar' ? 'inicio' : 'inicio');
  };

  const handleLogout = () => setShowLogoutModal(true);
  const confirmLogout = () => { setShowLogoutModal(false); setCurrentUser(null); };

  const handleStartConteo = (sessionData?: any) => {
    if (sessionData) setActiveSession(sessionData);
    setActiveTab('ejecucion');
  };

  const handleApproveAllWarehouses = () => {
    setWarehouses(prev => prev.map(wh => ({ ...wh, status: 'approved' as const, lastAuditDate: new Date().toLocaleDateString('es-CL') })));
    setInventoryCounts(prev => prev.map(inv => ({ ...inv, status: 'approved' as const, signature: inv.signature || { signedBy: currentUser?.name || 'Admin', signedAt: new Date().toLocaleString('es-CL'), role: 'Administrador', signatureType: 'typed' as const, signatureData: currentUser?.name || 'Admin', certificateHash: `HASH-${Date.now()}` } })));
  };

  const handleFinishConteo = (sessionData: any, auditItems: AuditItem[]) => {
    setInventoryCounts(prev => prev.map(inv => {
      if (inv.id === sessionData?.id || inv.code === sessionData?.code) {
        return { ...inv, status: 'pending_audit' as const, progressPercentage: 100, countedItems: inv.totalItems, completedByAuxiliar: currentUser?.name || 'Auxiliar', auditItems };
      }
      return inv;
    }));
    setWarehouses(prev => prev.map(wh => {
      if (sessionData?.warehouseName && wh.name.toLowerCase().includes(sessionData.warehouseName.toLowerCase())) {
        return { ...wh, status: 'pending_audit' as const };
      }
      return wh;
    }));
  };

  const handleApproveAudit = (inventoryId: string, signature: AdminSignature, comment?: string) => {
    let whName = '';
    setInventoryCounts(prev => prev.map(inv => {
      if (inv.id === inventoryId) {
        whName = inv.warehouseName;
        return { ...inv, status: 'approved' as const, signature };
      }
      return inv;
    }));
    setWarehouses(prev => prev.map(wh => {
      if (whName && wh.name.toLowerCase().includes(whName.toLowerCase())) {
        return { ...wh, status: 'active' as const, lastAuditDate: new Date().toLocaleDateString('es-CL') };
      }
      return wh;
    }));
  };

  const handleRequestRecount = (inventoryId: string, reason: string) => {
    setInventoryCounts(prev => prev.map(inv => {
      if (inv.id === inventoryId) return { ...inv, status: 'recount_requested' as const, recountReason: reason };
      return inv;
    }));
  };

  const handleAddComment = (inventoryId: string, commentText: string) => {
    setInventoryCounts(prev => prev.map(inv => {
      if (inv.id === inventoryId) {
        const newComments: AdminComment[] = [...(inv.adminComments || []), { id: `c-${Date.now()}`, author: currentUser?.name || 'User', role: currentUser?.role || 'administrador', date: new Date().toLocaleDateString('es-CL'), text: commentText }];
        return { ...inv, adminComments: newComments };
      }
      return inv;
    }));
  };

  const handleAuditOpenForWarehouse = (wh: Warehouse) => {
    const inv = inventoryCounts.find(i => i.warehouseName.toLowerCase().includes(wh.name.toLowerCase())) || inventoryCounts[0];
    setSelectedAuditInventory(inv);
  };

  const handleAuditOpenForInventory = (inv: InventoryCount) => setSelectedAuditInventory(inv);

  const renderView = () => {
    switch (activeTab) {
      case 'inicio': return <InicioView currentUser={currentUser!} warehouses={warehouses} inventoryCounts={inventoryCounts} products={products} onNavigate={(tab) => setActiveTab(tab as ActiveTab)} />;
      case 'dashboard': return <DashboardView warehouses={warehouses} products={products} inventoryCounts={inventoryCounts} />;
      case 'bodegas': return <BodegasView warehouses={warehouses} onAuditWarehouse={handleAuditOpenForWarehouse} onStartConteo={handleStartConteo} />;
      case 'productos': return <ProductosView products={products} />;
      case 'inventarios': return <InventariosView inventoryCounts={inventoryCounts} onStartConteo={handleStartConteo} onAuditInventory={handleAuditOpenForInventory} currentUser={currentUser!} allWarehousesApproved={allWarehousesApproved} onOpenErpModal={() => setIsErpModalOpen(true)} onApproveAllWarehouses={handleApproveAllWarehouses} />;
      case 'reportes': return <ReportesView warehouses={warehouses} products={products} inventoryCounts={inventoryCounts} onOpenErpModal={() => setIsErpModalOpen(true)} />;
      case 'ejecucion': return <EjecucionConteoView sessionData={activeSession} onBack={() => setActiveTab('inventarios')} onFinishConteo={handleFinishConteo} />;
      case 'configuracion': return <ConfiguracionSistemaView warehouses={warehouses} products={products} onDataImported={(whs: any, prods: any, invs: any) => { if (whs?.length) setWarehouses(whs); if (prods?.length) setProducts(prods); if (invs?.length) setInventoryCounts(invs); }} />;
      case 'perfil': return <PerfilView currentUser={currentUser!} onLogout={handleLogout} />;
      case 'aprobaciones': return <AprobacionesView onApprove={(id) => console.log('Approved:', id)} onReject={(id) => console.log('Rejected:', id)} />;
      default: return null;
    }
  };

  // Use a single root div with conditional visibility to avoid React DOM removal conflicts
  // caused by browser extensions (Google Translate, Grammarly, etc.) that inject nodes
  return (
    <div>
      {!currentUser && (
        <LoginView onLogin={handleLogin} />
      )}
      {currentUser && (
        <div className="flex h-screen bg-white text-[#1B3A6B] font-sans antialiased overflow-hidden">
          <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} collapsed={collapsed} setCollapsed={setCollapsed} currentUser={currentUser} onLogout={handleLogout} />
          <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
            <Header activeTab={activeTab} currentUser={currentUser} onLogout={handleLogout} warehouses={warehouses} />
            <div className="h-1 bg-[#E8A33D]" />
            <main className="flex-1 overflow-y-auto p-6 sm:p-8 bg-white">
              <div className="max-w-7xl mx-auto">
                {renderView()}
              </div>
            </main>
          </div>
          {selectedAuditInventory && <AdminAuditModal inventory={selectedAuditInventory} onClose={() => setSelectedAuditInventory(null)} onApprove={handleApproveAudit} onRequestRecount={handleRequestRecount} onAddComment={handleAddComment} currentUserRole={currentUser.role} currentUserName={currentUser.name} />}
          {isErpModalOpen && <ErpExportModal onClose={() => setIsErpModalOpen(false)} warehouses={warehouses} inventoryCounts={inventoryCounts} />}
          {showLogoutModal && <LogoutConfirmModal onConfirm={confirmLogout} onCancel={() => setShowLogoutModal(false)} pendingWork={{ openWarehouses: inventoryCounts.filter(i => i.status === 'in_progress').length, unconfirmedItems: 0 }} />}
        </div>
      )}
    </div>
  );
}
