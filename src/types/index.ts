export type ActiveTab = 'dashboard' | 'inicio' | 'bodegas' | 'productos' | 'inventarios' | 'reportes' | 'ejecucion' | 'configuracion' | 'perfil' | 'aprobaciones';

export type UserRole = 'auxiliar' | 'administrador';

export interface User {
  username: string;
  name: string;
  role: UserRole;
  avatarInitials: string;
  warehouseAccess: string;
}

export interface Warehouse {
  id: string;
  name: string;
  code: string;
  location: string;
  manager: string;
  capacityPercentage: number;
  totalSkus: number;
  lastAuditDate: string;
  status: 'active' | 'in_audit' | 'pending_audit' | 'maintenance' | 'approved' | 'inactive';
}

export interface Product {
  id: string;
  sku: string;
  barcode: string;
  name: string;
  category: string;
  warehouse: string;
  theoreticalStock: number;
  physicalStock: number;
  unit: string;
  unitPrice: number;
  lastCounted: string;
  status: 'matched' | 'discrepancy_low' | 'discrepancy_high' | 'pending';
  // Optional fields used by services and excel import
  warehouseName?: string;
  warehouseId?: string;
  unitOfMeasure?: string;
  location?: string;
}

export interface AuditItem {
  id: string;
  sku: string;
  name: string;
  unit: string;
  theoreticalStock: number;
  physicalStock: number;
  difference: number;
  notes: string;
  status: 'matched' | 'discrepancy_low' | 'discrepancy_high' | 'pending';
}

export interface AdminComment {
  id: string;
  author: string;
  role: string;
  date: string;
  text: string;
}

export interface AdminSignature {
  signedBy: string;
  signedAt: string;
  role: string;
  signatureType: 'drawn' | 'typed';
  signatureData: string;
  certificateHash: string;
}

export interface InventoryCount {
  id: string;
  code: string;
  title: string;
  warehouseName: string;
  startDate: string;
  assignedAuditors: string[];
  progressPercentage: number;
  countedItems: number;
  totalItems: number;
  status: 'draft' | 'in_progress' | 'pending_audit' | 'review_pending' | 'recount_requested' | 'approved' | 'completed';
  type: 'cyclical' | 'full' | 'blind';
  completedByAuxiliar?: string;
  completedAt?: string;
  adminComments?: AdminComment[];
  recountReason?: string;
  signature?: AdminSignature;
  auditItems?: AuditItem[];
}

export interface MetricCardData {
  title: string;
  value: string;
  change: string;
  isPositive: boolean;
  subtitle: string;
  iconName: string;
}


// CuentaVoz extended types
export interface PendingApproval {
  id: string;
  type: 'product' | 'warehouse';
  name: string;
  createdBy: string;
  createdAt: string;
  quantity?: number;
  unit?: string;
  warehouseName?: string;
  status: 'pending' | 'approved' | 'rejected';
}

export interface UserProfile {
  username: string;
  name: string;
  role: UserRole;
  avatarInitials: string;
  warehouseAccess: string;
  email?: string;
  phone?: string;
  employeeCode?: string;
  photo?: string;
  voiceLanguage?: string;
  voiceSpeed?: number;
  voiceConfirmation?: boolean;
}

export interface ActivityLog {
  id: string;
  action: string;
  user: string;
  timestamp: string;
  detail?: string;
}
