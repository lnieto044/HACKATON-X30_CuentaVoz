import { Product, Warehouse, InventoryCount } from '../types/index';

export const COLLECTIONS = {
  USERS: 'users',
  WAREHOUSES: 'warehouses',
  PRODUCTS: 'products',
  INVENTORY: 'inventory',
  COUNTS: 'counts',
  AUDITS: 'audits',
  REPORTS: 'reports'
};

// Local-first approach: these functions resolve immediately without calling Firebase
// This ensures the Excel import never hangs waiting for a remote connection
export async function upsertWarehouse(warehouse: Partial<Warehouse> & { name: string }) {
  const whId = warehouse.id || `wh-${(warehouse as any).code || warehouse.name.toLowerCase().replace(/[^a-z0-9]/g, '-')}`;
  return { id: whId, action: 'local', data: warehouse };
}

export async function upsertProduct(product: Partial<Product> & { sku: string; name: string }) {
  const prodId = product.id || `prod-${product.sku.toLowerCase().replace(/[^a-z0-9]/g, '-')}`;
  return { id: prodId, action: 'local', data: product };
}

export async function getAllWarehouses(): Promise<Warehouse[]> {
  return [];
}

export async function getAllProducts(): Promise<Product[]> {
  return [];
}
