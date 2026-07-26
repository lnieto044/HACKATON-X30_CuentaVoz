import * as XLSX from 'xlsx';
import { Product, Warehouse } from '../types/index';
import { upsertProduct, upsertWarehouse } from './firestoreService';

export interface ExcelImportProgress {
  stage: 'reading' | 'parsing' | 'saving' | 'completed' | 'error';
  currentSheet?: string;
  totalSheets?: number;
  processedItems?: number;
  totalItems?: number;
  percent?: number;
  message?: string;
}

export interface ExcelPreviewRow {
  sku: string;
  barcode: string;
  name: string;
  category: string;
  warehouseName: string;
  theoreticalStock: number;
  unitPrice: number;
  sheetName: string;
  status: 'NUEVO' | 'ACTUALIZADO' | 'OK' | 'ERROR';
}

export interface SheetBreakdown {
  sheetName: string;
  isBodegasSheet: boolean;
  warehouseName: string;
  productsImportedCount: number;
  hasErrors: boolean;
  errors: string[];
}

export interface ExcelImportSummary {
  fileName: string;
  totalSheetsProcessed: number;
  sheetsFound: string[];
  totalWarehousesDetected: number;
  totalWarehousesCreated: number;
  totalProductsDetected: number;
  totalProductsCreated: number;
  totalProductsUpdated: number;
  totalInventoryCountsLoaded: number;
  importedRecordsCount: number;
  sheetBreakdowns: SheetBreakdown[];
  errors: string[];
  previewRows: ExcelPreviewRow[];
  warehousesList: Warehouse[];
  productsList: Product[];
  inventoryCountsList: any[];
}

/**
 * Direct parser for the Colsubsidio Piscilago Excel format.
 * Each sheet has columns: [index] | Nr.Artículo | Artículo | Unidad | SD
 * The header row contains these exact column names.
 */
export async function parseAndImportExcelFile(
  file: File,
  existingWarehouses: Warehouse[] = [],
  existingProducts: Product[] = [],
  onProgress?: (progress: ExcelImportProgress) => void
): Promise<ExcelImportSummary> {
  const fileName = file.name;

  if (onProgress) onProgress({ stage: 'reading', percent: 10, message: `Leyendo ${fileName}...` });

  const arrayBuffer = await file.arrayBuffer();
  const workbook = XLSX.read(arrayBuffer, { type: 'array' });
  const sheetNames = workbook.SheetNames;

  if (onProgress) onProgress({ stage: 'parsing', percent: 25, message: `${sheetNames.length} hojas encontradas` });

  const allWarehouses: Map<string, { code: string; name: string; location: string }> = new Map();
  const allProducts: Product[] = [];
  const previewRows: ExcelPreviewRow[] = [];
  const sheetBreakdowns: SheetBreakdown[] = [];
  const errors: string[] = [];
  let productSeq = 0;

  for (let sIdx = 0; sIdx < sheetNames.length; sIdx++) {
    const sheetName = sheetNames[sIdx];
    const sheet = workbook.Sheets[sheetName];
    if (!sheet) continue;

    const grid: any[][] = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: '' });
    const sheetNameUpper = sheetName.trim().toUpperCase();

    if (onProgress) onProgress({
      stage: 'parsing',
      percent: 25 + Math.round((sIdx / sheetNames.length) * 50),
      message: `Procesando "${sheetName}"...`
    });

    // Check if this is the BODEGAS sheet
    if (sheetNameUpper.includes('BODEGAS DISPONIBLES') || sheetNameUpper.includes('BODEGAS')) {
      // Parse warehouse names from column index 2 (third column)
      for (let r = 0; r < grid.length; r++) {
        const row = grid[r];
        if (!Array.isArray(row)) continue;
        // Find the cell with the warehouse name - try columns 1, 2, 3
        for (let c = 1; c <= 3; c++) {
          const val = String(row[c] || '').trim();
          if (val && val.length > 3 && isNaN(Number(val)) && !val.toUpperCase().includes('CANTIDAD') && !val.toUpperCase().includes('BODEGAS')) {
            allWarehouses.set(val.toUpperCase(), { code: `WH-${allWarehouses.size + 1}`, name: val, location: 'Piscilago' });
            break;
          }
        }
      }
      sheetBreakdowns.push({ sheetName, isBodegasSheet: true, warehouseName: 'Catálogo', productsImportedCount: 0, hasErrors: false, errors: [] });
      continue;
    }

    // This is a product/stock sheet - find the header row
    let headerRow = -1;
    let colCodigo = -1;
    let colNombre = -1;
    let colUnidad = -1;
    let colStock = -1;

    for (let r = 0; r < Math.min(grid.length, 15); r++) {
      const row = grid[r];
      if (!Array.isArray(row)) continue;

      for (let c = 0; c < row.length; c++) {
        const cell = String(row[c] || '').trim().toUpperCase();
        if (cell.includes('NR.ART') || cell.includes('NR.ART') || cell === 'NR.ARTÍCULO' || cell === 'NR.ARTICULO') {
          colCodigo = c;
          headerRow = r;
        }
        if (cell === 'ARTÍCULO' || cell === 'ARTICULO' || cell === 'ARTÃ\u008DCULO') {
          colNombre = c;
          headerRow = r;
        }
        if (cell === 'UNIDAD') {
          colUnidad = c;
        }
        if (cell === 'SD' || cell === 'STOCK' || cell === 'STOCK SD') {
          colStock = c;
        }
      }
      if (colCodigo !== -1 || colNombre !== -1) break;
    }

    // If we still didn't find columns, try a more aggressive approach
    // Look for any row that has "Nr." in it
    if (headerRow === -1) {
      for (let r = 0; r < Math.min(grid.length, 15); r++) {
        const row = grid[r];
        if (!Array.isArray(row)) continue;
        const rowStr = row.map(c => String(c || '')).join('|').toUpperCase();
        if (rowStr.includes('NR.') && rowStr.includes('UNIDAD')) {
          headerRow = r;
          for (let c = 0; c < row.length; c++) {
            const cell = String(row[c] || '').trim().toUpperCase();
            if (cell.includes('NR.')) colCodigo = c;
            else if (cell.includes('ART')) colNombre = c;
            else if (cell.includes('UNID')) colUnidad = c;
            else if (cell === 'SD') colStock = c;
          }
          break;
        }
      }
    }

    // Last resort: if header found but SD column not found, it's the last numeric column
    if (headerRow !== -1 && colStock === -1) {
      const row = grid[headerRow];
      if (Array.isArray(row)) {
        for (let c = row.length - 1; c >= 0; c--) {
          const cell = String(row[c] || '').trim().toUpperCase();
          if (cell === 'SD') { colStock = c; break; }
        }
        // If still not found, just use the last column
        if (colStock === -1) colStock = row.length - 1;
      }
    }

    const warehouseName = sheetName.trim();
    if (!allWarehouses.has(warehouseName.toUpperCase())) {
      allWarehouses.set(warehouseName.toUpperCase(), { code: `WH-${allWarehouses.size + 1}`, name: warehouseName, location: 'Piscilago' });
    }

    let productsCount = 0;

    if (headerRow !== -1 && (colCodigo !== -1 || colNombre !== -1)) {
      for (let r = headerRow + 1; r < grid.length; r++) {
        const row = grid[r];
        if (!Array.isArray(row) || row.length === 0) continue;

        const codigo = colCodigo !== -1 ? String(row[colCodigo] || '').trim() : '';
        const nombre = colNombre !== -1 ? String(row[colNombre] || '').trim() : '';

        // Skip empty rows and total rows
        if (!nombre && !codigo) continue;
        if (nombre.toUpperCase().includes('TOTAL') || nombre.toUpperCase().includes('ARTICULO')) continue;
        if (codigo.toUpperCase().includes('TOTAL')) continue;

        const unidad = colUnidad !== -1 ? String(row[colUnidad] || 'Unidad').trim() : 'Unidad';
        const stockRaw = colStock !== -1 ? row[colStock] : 0;
        const stock = !isNaN(Number(stockRaw)) ? Number(stockRaw) : 0;

        productSeq++;
        const sku = codigo || `SIN-${productSeq.toString().padStart(4, '0')}`;

        const product: Product = {
          id: `prod-${sIdx}-${productsCount}`,
          sku,
          barcode: '',
          name: nombre.toUpperCase(),
          category: 'General',
          warehouse: warehouseName,
          theoreticalStock: stock,
          physicalStock: stock,
          unit: unidad,
          unitPrice: 0,
          lastCounted: '',
          status: 'matched',
          warehouseName: warehouseName,
        };

        allProducts.push(product);
        productsCount++;

        previewRows.push({
          sku,
          barcode: '',
          name: nombre.toUpperCase(),
          category: 'General',
          warehouseName: sheetName, // Use EXACT sheet name for filtering
          theoreticalStock: stock,
          unitPrice: 0,
          sheetName: sheetName, // EXACT match with button text
          status: 'NUEVO'
        });

        await upsertProduct({ sku, name: nombre, category: 'General', theoreticalStock: stock, unitOfMeasure: unidad, warehouseName });
      }
    } else {
      errors.push(`Hoja "${sheetName}": No se encontraron columnas de producto`);
    }

    sheetBreakdowns.push({
      sheetName,
      isBodegasSheet: false,
      warehouseName,
      productsImportedCount: productsCount,
      hasErrors: productsCount === 0,
      errors: productsCount === 0 ? ['No se detectaron productos'] : []
    });
  }

  // Build final warehouses list
  const warehousesList: Warehouse[] = Array.from(allWarehouses.values()).map((w, idx) => ({
    id: `wh-imp-${idx + 1}`,
    name: w.name,
    code: w.code,
    location: w.location,
    manager: 'Equipo Piscilago',
    capacityPercentage: Math.floor(50 + Math.random() * 40),
    totalSkus: allProducts.filter(p => p.warehouseName?.toUpperCase() === w.name.toUpperCase()).length,
    lastAuditDate: new Date().toLocaleDateString('es-CO'),
    status: 'active' as const
  }));

  // Build inventory counts
  const inventoryCountsList = warehousesList.filter(w => w.totalSkus > 0).map((wh, idx) => ({
    id: `inv-imp-${idx + 1}`,
    code: `TF-ERP-${wh.code}`,
    title: `Toma Física — ${wh.name}`,
    warehouseName: wh.name,
    startDate: new Date().toLocaleDateString('es-CO'),
    assignedAuditors: ['Equipo Piscilago'],
    progressPercentage: 100,
    countedItems: wh.totalSkus,
    totalItems: wh.totalSkus,
    status: 'completed' as const,
    type: 'full' as const,
    auditItems: []
  }));

  if (onProgress) onProgress({ stage: 'completed', percent: 100, message: '¡Importación completada!' });

  return {
    fileName,
    totalSheetsProcessed: sheetNames.length,
    sheetsFound: sheetNames,
    totalWarehousesDetected: warehousesList.length,
    totalWarehousesCreated: warehousesList.length,
    totalProductsDetected: allProducts.length,
    totalProductsCreated: allProducts.length,
    totalProductsUpdated: 0,
    totalInventoryCountsLoaded: inventoryCountsList.length,
    importedRecordsCount: allProducts.length,
    sheetBreakdowns,
    errors,
    previewRows,
    warehousesList,
    productsList: allProducts,
    inventoryCountsList
  };
}
