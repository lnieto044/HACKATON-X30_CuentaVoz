import React, { useState, useEffect, useRef } from 'react';
import { 
  ArrowLeft, 
  Save, 
  Pause, 
  Play, 
  CheckCircle2, 
  Mic, 
  MicOff, 
  Sparkles, 
  AlertTriangle, 
  Clock, 
  Send, 
  Bot, 
  User as UserIcon, 
  Check, 
  RefreshCw, 
  Layers, 
  Warehouse, 
  UserCheck, 
  Calendar, 
  AlertCircle,
  HelpCircle,
  Info,
  X,
  XCircle,
  Cpu,
  Zap,
  ShieldCheck,
  CheckSquare,
  Volume2,
  FileText
} from 'lucide-react';

interface RowItem {
  id: string;
  code: string;
  productName: string;
  category: string;
  unit: string;
  stockErp: number;
  countedQty: number | '';
  notes: string;
  status: 'coincide' | 'faltante' | 'sobrante' | 'pendiente';
}

interface ChatMessage {
  id: string;
  sender: 'user' | 'agent';
  text: string;
  timestamp: string;
  actionTaken?: string;
}

interface DetectedInfo {
  sku: string;
  productName: string;
  qty: number;
  unit: string;
  confidence: number;
  location?: string;
  statusType?: 'normal' | 'not_found' | 'unit_mismatch' | 'abnormal_qty';
  mismatchDetail?: string;
  historicalQty?: number;
}

export type AiStatus = 'escuchando' | 'procesando' | 'validando' | 'registrado';

import { AuditItem } from '../types/index';

interface EjecucionConteoViewProps {
  sessionData?: any;
  onBack: () => void;
  onFinishConteo?: (sessionData: any, auditItems: AuditItem[]) => void;
}

export const EjecucionConteoView: React.FC<EjecucionConteoViewProps> = ({ sessionData, onBack, onFinishConteo }) => {
  // Session Header Info
  const warehouseName = sessionData?.warehouseName || 'Bodega Principal - Central Santiago';
  const managerName = sessionData?.assignedAuditors?.[0] || 'Juan Delgado (Admin Bodega)';
  const startDate = sessionData?.startDate || '23 de Julio, 2026';
  const startTime = '08:15 AM';

  // Session Control States
  const [isPaused, setIsPaused] = useState(false);
  const [saveSuccessToast, setSaveSuccessToast] = useState(false);
  const [isFinalizeModalOpen, setIsFinalizeModalOpen] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(5052); // 1h 24m 12s initial

  // Table Rows State
  const [items, setItems] = useState<RowItem[]>([
    {
      id: 'item-1',
      code: 'SKU-8841',
      productName: 'Cable Fibra Óptica Monomodo 24 hilos',
      category: 'Conectividad & Redes',
      unit: 'Metro',
      stockErp: 1250,
      countedQty: 1250,
      notes: 'Verificado por carrete 4B',
      status: 'coincide'
    },
    {
      id: 'item-2',
      code: 'SKU-2049',
      productName: 'Transceptor SFP+ 10G Cisco Dual LC',
      category: 'Equipos Activos',
      unit: 'Unid',
      stockErp: 180,
      countedQty: 168,
      notes: 'Empaque caja 3 incompleto (12 u. menos)',
      status: 'faltante'
    },
    {
      id: 'item-3',
      code: 'SKU-1102',
      productName: 'Switch Gestionable 24 Puertos Gigabit',
      category: 'Equipos Activos',
      unit: 'Unid',
      stockErp: 45,
      countedQty: 45,
      notes: 'Series auditadas por escáner',
      status: 'coincide'
    },
    {
      id: 'item-4',
      code: 'SKU-3392',
      productName: 'Patch Cord UTP Cat6a 2m Azul',
      category: 'Cableado Estructurado',
      unit: 'Unid',
      stockErp: 500,
      countedQty: 520,
      notes: 'Excedente en bolsa sellada secundaria',
      status: 'sobrante'
    },
    {
      id: 'item-5',
      code: 'SKU-5041',
      productName: 'Servidor Rackeable 2U Enterprise Gen11',
      category: 'Servidores & Datacenter',
      unit: 'Unid',
      stockErp: 12,
      countedQty: '',
      notes: '',
      status: 'pendiente'
    },
    {
      id: 'item-6',
      code: 'SKU-7721',
      productName: 'Módulo SFP RJ45 Gigabit Ethernet',
      category: 'Equipos Activos',
      unit: 'Unid',
      stockErp: 210,
      countedQty: 210,
      notes: 'Conteo ciego verificado',
      status: 'coincide'
    }
  ]);

  // SMARTCOUNT AI Voice & Assistant States
  const [isListening, setIsListening] = useState(false);
  const [aiStatus, setAiStatus] = useState<AiStatus>('registrado');
  const [aiTextInput, setAiTextInput] = useState('');
  const [selectedRowForVoice, setSelectedRowForVoice] = useState<string | null>(null);

  // Detected Info State
  const [detectedInfo, setDetectedInfo] = useState<DetectedInfo | null>({
    sku: 'SKU-5041',
    productName: 'Servidor Rackeable 2U Enterprise Gen11',
    qty: 12,
    unit: 'Unid',
    confidence: 98.4,
    location: 'Estante RACK 04 - Sector C'
  });

  // Popup New Product Creation Modal State
  const [isCreateProductModalOpen, setIsCreateProductModalOpen] = useState(false);
  const [newProductForm, setNewProductForm] = useState({
    code: 'SKU-ATUN-170',
    name: 'Atún en Lomo Conserva 170g',
    unit: 'Latas',
    cost: '2.80',
    supplier: 'Conservas & Alimentos del Mar S.A.',
    category: 'Abarrotes / Enlatados',
    warehouse: 'Bodega Principal A-01'
  });

  // Popup New Warehouse (Bodega) Creation Modal State
  const [isCreateWarehouseModalOpen, setIsCreateWarehouseModalOpen] = useState(false);
  const [newWarehouseForm, setNewWarehouseForm] = useState({
    code: 'BOD-NORTE-02',
    name: 'Bodega Norte Climatizada',
    manager: 'Carlos Mendoza',
    location: 'Zona Industrial Sector 4 - Galpón B',
    costCenter: 'CC-1020 Logística'
  });

  // State for "Simular comando de voz" box
  const [voiceSimInput, setVoiceSimInput] = useState<string>('Cinco litros de aceite');
  const [voiceSimResult, setVoiceSimResult] = useState<{
    phrase: string;
    product: string;
    sku: string;
    qty: number;
    unit: string;
    confidence: number;
    status: string;
  } | null>({
    phrase: 'Cinco litros de aceite',
    product: 'Aceite Vegetal Comestible Superior 1L',
    sku: 'SKU-1011',
    qty: 5,
    unit: 'Litros',
    confidence: 98.6,
    status: '🟢 Escuchado → 🟡 Interpretado con Éxito (Voz Auditable)'
  });

  // State for Correction and Observation Modals (Alerta Inteligente)
  const [isObservationModalOpen, setIsObservationModalOpen] = useState<boolean>(false);
  const [observationNoteInput, setObservationNoteInput] = useState<string>('Sobrestock verificado por recepción de pedido masivo especial.');
  const [isCorrectionModalOpen, setIsCorrectionModalOpen] = useState<boolean>(false);
  const [correctedQtyInput, setCorrectedQtyInput] = useState<string>('9');

  const [activeAgentResponse, setActiveAgentResponse] = useState<string>(
    'He identificado 12 unidades para el Servidor SKU-5041 en RACK 04 con alta confianza (98.4%). ¿Deseas confirmar el registro?'
  );

  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([
    {
      id: 'msg-1',
      sender: 'user',
      text: 'En el estante B-12 conté 168 transceptores Cisco SFP+, la caja 3 venía abierta.',
      timestamp: '08:22 AM'
    },
    {
      id: 'msg-2',
      sender: 'agent',
      text: 'Entendido. Actualicé SKU-2049 a 168 unidades. Se registró una diferencia de -12 unidades (Faltante) con la observación sobre el empaque.',
      timestamp: '08:22 AM',
      actionTaken: 'Modificado SKU-2049 (Qty: 168)'
    },
    {
      id: 'msg-3',
      sender: 'user',
      text: 'En el sector de cables la bolsa del Patch Cord Cat6a trae 520 unidades.',
      timestamp: '08:41 AM'
    },
    {
      id: 'msg-4',
      sender: 'agent',
      text: 'Registrado SKU-3392 con 520 unidades. Generó un sobrante de +20 unidades sobre el stock ERP.',
      timestamp: '08:41 AM',
      actionTaken: 'Modificado SKU-3392 (Qty: 520)'
    },
    {
      id: 'msg-5',
      sender: 'user',
      text: 'Audio dictado: En RACK 04 hay 12 servidores Gen11.',
      timestamp: '08:52 AM'
    }
  ]);

  // Timer Effect
  useEffect(() => {
    if (isPaused) return;
    const interval = setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [isPaused]);

  // Format Elapsed Time
  const formatTime = (secs: number) => {
    const hrs = Math.floor(secs / 3600);
    const mins = Math.floor((secs % 3600) / 60);
    const s = secs % 60;
    return `${hrs.toString().padStart(2, '0')}h ${mins.toString().padStart(2, '0')}m ${s.toString().padStart(2, '0')}s`;
  };

  // Recalculate Row Status
  const handleQtyChange = (id: string, val: string) => {
    const num = val === '' ? '' : Number(val);
    setItems((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;

        let status: RowItem['status'] = 'pendiente';
        if (num !== '') {
          const diff = num - item.stockErp;
          if (diff === 0) status = 'coincide';
          else if (diff < 0) status = 'faltante';
          else status = 'sobrante';
        }

        return {
          ...item,
          countedQty: num,
          status
        };
      })
    );
  };

  const handleNotesChange = (id: string, text: string) => {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, notes: text } : item))
    );
  };

  // Voice Dictation Trigger on Specific Row
  const handleMicRowClick = (item: RowItem) => {
    setSelectedRowForVoice(item.code);
    
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setActiveAgentResponse('⚠️ Tu navegador no soporta reconocimiento de voz. Usa Chrome o Edge.');
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'es-CO';
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onstart = () => {
      setIsListening(true);
      setAiStatus('escuchando');
      setActiveAgentResponse(`🟢 Escuchando para ${item.code} (${item.productName}). Dicta la cantidad...`);
    };

    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      setIsListening(false);
      setAiStatus('procesando');
      
      // Try to extract a number from the transcript
      const numMatch = transcript.match(/\d+/);
      const qty = numMatch ? parseInt(numMatch[0]) : item.stockErp;
      
      handleQtyChange(item.id, String(qty));
      handleNotesChange(item.id, `Voz: "${transcript}"`);
      
      setDetectedInfo({
        sku: item.code,
        productName: item.productName,
        qty: qty,
        unit: item.unit,
        confidence: 97.2,
        location: 'Dictado por voz'
      });
      setAiStatus('registrado');
      setActiveAgentResponse(`✓ Escuché "${transcript}" → ${qty} ${item.unit} para ${item.productName}`);
    };

    recognition.onerror = () => {
      setIsListening(false);
      setAiStatus('registrado');
      setActiveAgentResponse('No se escuchó nada. Intenta de nuevo.');
    };

    recognition.onend = () => setIsListening(false);
    recognition.start();
  };

  // Real Speech Recognition with Web Speech API
  const recognitionRef = useRef<any>(null);

  // Text-to-Speech: CuentaVoz habla las respuestas
  const hablar = (texto: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(texto);
      utterance.lang = 'es-CO';
      utterance.rate = 1.0;
      utterance.pitch = 1.0;
      window.speechSynthesis.speak(utterance);
    }
  };

  const toggleBigMic = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    
    if (!SpeechRecognition) {
      setActiveAgentResponse('⚠️ Tu navegador no soporta reconocimiento de voz. Usa Chrome o Edge.');
      return;
    }

    if (isListening) {
      // Stop listening
      if (recognitionRef.current) {
        recognitionRef.current.stop();
        recognitionRef.current = null;
      }
      setIsListening(false);
      setAiStatus('procesando');
      setActiveAgentResponse('Procesando dictado de voz...');
    } else {
      // Start listening
      const recognition = new SpeechRecognition();
      recognition.lang = 'es-CO';
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;

      recognition.onstart = () => {
        setIsListening(true);
        setAiStatus('escuchando');
        setActiveAgentResponse('🟢 Escuchando... Dicta el producto y la cantidad.');
      };

      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setIsListening(false);
        setAiStatus('procesando');
        setActiveAgentResponse(`Procesando: "${transcript}"`);
        
        // Process through voice simulation pipeline with small delay
        setTimeout(() => {
          handleProcessVoiceSimulation(transcript);
        }, 300);
      };

      recognition.onerror = (event: any) => {
        setIsListening(false);
        setAiStatus('registrado');
        if (event.error === 'no-speech') {
          setActiveAgentResponse('No escuché nada. Presiona el micrófono y habla.');
        } else if (event.error === 'not-allowed') {
          setActiveAgentResponse('⚠️ Permiso de micrófono denegado. Permite el acceso en tu navegador.');
        } else {
          setActiveAgentResponse(`Error de voz: ${event.error}. Intenta de nuevo.`);
        }
      };

      recognition.onend = () => {
        if (isListening) {
          setIsListening(false);
        }
      };

      recognitionRef.current = recognition;
      recognition.start();
    }
  };

  // Register Detected Info to Table
  const handleConfirmDetectedInfo = () => {
    if (!detectedInfo) return;

    // Find row
    const targetItem = items.find((i) => i.code === detectedInfo.sku);
    if (targetItem) {
      handleQtyChange(targetItem.id, String(detectedInfo.qty));
      handleNotesChange(targetItem.id, `Confirmado vía SMARTCOUNT AI (${detectedInfo.confidence}% conf.)`);
    }

    const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    const newMsg: ChatMessage = {
      id: `agt-${Date.now()}`,
      sender: 'agent',
      text: `✅ Registrado con éxito: ${detectedInfo.productName} (${detectedInfo.sku}) -> ${detectedInfo.qty} ${detectedInfo.unit}. Coincidencia validada con ERP.`,
      timestamp: timeStr,
      actionTaken: `Registrado ${detectedInfo.sku} (${detectedInfo.qty} ${detectedInfo.unit})`
    };

    setChatHistory((prev) => [...prev, newMsg]);
    setAiStatus('registrado');
    setActiveAgentResponse(`✓ El conteo para ${detectedInfo.sku} ha sido registrado exitosamente en la planilla.`);
    setDetectedInfo(null);
  };

  // Cancel Detected Info
  const handleCancelDetectedInfo = () => {
    setDetectedInfo(null);
    setAiStatus('escuchando');
    setActiveAgentResponse('Proceso cancelado. Listo para recibir un nuevo comando de voz o escrito.');
  };

  // Open Create Product Popup Modal
  const handleOpenCreateProductModal = () => {
    if (detectedInfo) {
      setNewProductForm({
        code: detectedInfo.sku && detectedInfo.sku !== 'SIN-REGISTRO' ? detectedInfo.sku : 'SKU-ATUN-170',
        name: detectedInfo.productName || 'Atún en Lomo Conserva 170g',
        unit: detectedInfo.unit || 'Latas',
        cost: '2.80',
        supplier: 'Conservas & Alimentos del Mar S.A.',
        category: 'Abarrotes / Enlatados',
        warehouse: 'Bodega Principal A-01'
      });
    }
    setIsCreateProductModalOpen(true);
  };

  // Submit New Product Creation
  const handleCreateProductSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    const newCode = newProductForm.code.trim() || `SKU-${Math.floor(1000 + Math.random() * 9000)}`;
    const newName = newProductForm.name.trim() || 'Nuevo Producto Registrado';
    const newUnit = newProductForm.unit || 'Unid';
    const countedQty = detectedInfo?.qty || 50;

    // Create item in counting table
    const newCountItem: RowItem = {
      id: `item-${Date.now()}`,
      code: newCode,
      productName: newName,
      category: newProductForm.category || 'General',
      unit: newUnit,
      stockErp: 0,
      countedQty: countedQty,
      notes: `Alta vía SMARTCOUNT AI | Proveedor: ${newProductForm.supplier} | Bodega: ${newProductForm.warehouse} | Costo: $${newProductForm.cost}`,
      status: 'sobrante'
    };

    setItems((prev) => [newCountItem, ...prev]);

    // Add chat notification message
    const newMsg: ChatMessage = {
      id: `agt-${Date.now()}`,
      sender: 'agent',
      text: `✨ ¡Producto Creado Exitosamente! '${newName}' (${newCode}) dado de alta en catálogo (Categoría: ${newProductForm.category}, Bodega: ${newProductForm.warehouse}, Costo: $${newProductForm.cost}, Proveedor: ${newProductForm.supplier}). Cantidad contada (${countedQty} ${newUnit}) sumada a la planilla.`,
      timestamp: timeStr,
      actionTaken: `Creado producto ${newCode}`
    };

    setChatHistory((prev) => [...prev, newMsg]);

    // Close popup modal and return to count view automatically keeping conversation open
    setIsCreateProductModalOpen(false);
    setDetectedInfo(null);
    setAiStatus('registrado');
    setActiveAgentResponse(`✓ Producto '${newName}' creado e incorporado al conteo activo. La conversación con SMARTCOUNT AI sigue abierta para el próximo dictado.`);
  };

  // Submit New Warehouse Creation
  const handleCreateWarehouseSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    const code = newWarehouseForm.code.trim() || 'BOD-NORTE-02';
    const name = newWarehouseForm.name.trim() || 'Bodega Norte Climatizada';
    const manager = newWarehouseForm.manager.trim() || 'Carlos Mendoza';
    const location = newWarehouseForm.location.trim() || 'Zona Industrial Sector 4';
    const costCenter = newWarehouseForm.costCenter.trim() || 'CC-1020 Logística';

    // Add chat notification message
    const newMsg: ChatMessage = {
      id: `agt-${Date.now()}`,
      sender: 'agent',
      text: `🏬 ¡Bodega Creada Exitosamente! '${name}' (${code}) fue dada de alta en el ERP. Responsable: ${manager} | Ubicación: ${location} | Centro de Costos: ${costCenter}. Continuamos la toma de inventario automáticamente.`,
      timestamp: timeStr,
      actionTaken: `Creada Bodega ${code}`
    };

    setChatHistory((prev) => [...prev, newMsg]);

    // Close popup modal and return to count view automatically keeping conversation open
    setIsCreateWarehouseModalOpen(false);
    setDetectedInfo(null);
    setAiStatus('registrado');
    setActiveAgentResponse(`✓ Bodega '${name}' (${code}) registrada en el ERP. La conversación con SMARTCOUNT AI sigue abierta y el inventario continúa automáticamente.`);
  };

  // Process Voice Simulation Input ("Simular comando de voz")
  const handleProcessVoiceSimulation = (phraseOverride?: string) => {
    const phrase = (phraseOverride !== undefined ? phraseOverride : voiceSimInput).trim();
    if (!phrase) return;

    const pLower = phrase.toLowerCase();
    let qty = 1;
    let unit = 'Unidades';
    let product = 'Producto General';
    let sku = 'SKU-GEN-01';
    let confidence = 98.4;
    let location = 'Bodega Principal A-01';

    // Parse Quantity
    if (pLower.includes('cinco') || pLower.includes(' 5 ') || pLower.startsWith('5 ')) qty = 5;
    else if (pLower.includes('diez') || pLower.includes(' 10 ') || pLower.startsWith('10 ')) qty = 10;
    else if (pLower.includes('veinte') || pLower.includes(' 20 ') || pLower.startsWith('20 ')) qty = 20;
    else if (pLower.includes('treinta') || pLower.includes(' 30 ') || pLower.startsWith('30 ')) qty = 30;
    else if (pLower.includes('cincuenta') || pLower.includes(' 50 ') || pLower.startsWith('50 ')) qty = 50;
    else if (pLower.includes('cien') || pLower.includes(' 100 ') || pLower.startsWith('100 ')) qty = 100;
    else if (pLower.includes('doce') || pLower.includes(' 12 ') || pLower.startsWith('12 ')) qty = 12;
    else {
      const matchNum = phrase.match(/\d+/);
      if (matchNum) qty = parseInt(matchNum[0], 10);
    }

    // Parse Unit
    if (pLower.includes('litro')) unit = 'Litros';
    else if (pLower.includes('kilo') || pLower.includes('kg')) unit = 'Kilos';
    else if (pLower.includes('caja')) unit = 'Cajas';
    else if (pLower.includes('lata')) unit = 'Latas';
    else if (pLower.includes('galon') || pLower.includes('galón')) unit = 'Galones';
    else if (pLower.includes('bulto')) unit = 'Bultos';
    else if (pLower.includes('metro')) unit = 'Metros';

    // Parse Product
    if (pLower.includes('aceite')) {
      product = 'Aceite Vegetal Comestible Superior 1L';
      sku = 'SKU-1011';
      confidence = 98.6;
      location = 'Estante A-02 / Alimentos';
    } else if (pLower.includes('arroz')) {
      product = 'Arroz Extra Grano Largo Saco 1kg';
      sku = 'SKU-1035';
      confidence = 98.2;
      location = 'Silo 3 / Granos';
    } else if (pLower.includes('leche')) {
      product = 'Leche Entera UHT 1L (Caja 12 unidades)';
      sku = 'SKU-1020';
      confidence = 99.2;
      location = 'Pasillo B-05 / Lácteos';
    } else if (pLower.includes('atun') || pLower.includes('atún')) {
      product = 'Atún en Lomo Conserva 170g';
      sku = 'SKU-ATUN-170';
      confidence = 97.5;
      location = 'Zona de Recepción Temp';
    } else if (pLower.includes('servidor') || pLower.includes('servidores')) {
      product = 'Servidor Rack ProLiant Gen11';
      sku = 'SKU-5041';
      confidence = 98.4;
      location = 'Estante RACK 04 - Sector C';
    } else {
      let rawProd = phrase.replace(/(cinco|diez|veinte|treinta|cincuenta|cien|\d+)/gi, '').replace(/(litros|kilos|cajas|latas|unidades|galones|de)/gi, '').trim();
      if (!rawProd) rawProd = phrase;
      product = rawProd.charAt(0).toUpperCase() + rawProd.slice(1);
      sku = `SKU-${Math.floor(1000 + Math.random() * 9000)}`;
      confidence = 95.0;
    }

    setAiStatus('escuchando');
    setActiveAgentResponse(`🟢 Escuchando voz capturada: "${phrase}"...`);

    setTimeout(() => {
      setAiStatus('procesando');
      setActiveAgentResponse(`🟡 Extrayendo patrones acústicos para "${phrase}"...`);

      setTimeout(() => {
        setAiStatus('validando');
        setActiveAgentResponse(`🔵 Interpretabilidad IA de voz: "${phrase}" -> Producto: ${product}, Cantidad: ${qty} ${unit}`);

        setTimeout(() => {
          setAiStatus('registrado');

          const isAbnormal = qty === 90 || qty >= 90 || pLower.includes('90') || pLower.includes('noventa');

          const resultObj = {
            phrase: phrase,
            product: product,
            sku: sku,
            qty: qty,
            unit: unit,
            confidence: confidence,
            status: isAbnormal
              ? '⚠️ Escuchado → 🔴 Posible Error Detectado (Desviación del Promedio Histórico ERP: 9 cajas)'
              : '🟢 Escuchado → 🟡 Interpretado con Éxito (Voz Auditable)'
          };

          setVoiceSimResult(resultObj);

          setDetectedInfo({
            sku: sku,
            productName: product,
            qty: qty,
            unit: unit,
            confidence: confidence,
            location: location,
            statusType: isAbnormal ? 'abnormal_qty' : 'normal',
            historicalQty: isAbnormal ? 9 : undefined,
            mismatchDetail: isAbnormal ? `El promedio histórico es 9 ${unit}. ¿Desea confirmar ${qty}?` : undefined
          });

          const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
          const userMsg: ChatMessage = {
            id: `usr-${Date.now()}`,
            sender: 'user',
            text: `🎙️ [Comando de Voz]: "${phrase}"`,
            timestamp: timeStr
          };

          const agentMsg: ChatMessage = {
            id: `agt-${Date.now()}`,
            sender: 'agent',
            text: isAbnormal
              ? `⚠️ SMARTCOUNT AI detectó desviación histórica: "${phrase}".\n• Producto: ${product} (${sku})\n• Cantidad escuchada: ${qty} ${unit}\n• Promedio Histórico ERP: 9 ${unit}\n• Estado: Posible Error Detectado`
              : `🎙️ SMARTCOUNT AI escuchó: "${phrase}".\n• Producto: ${product} (${sku})\n• Cantidad: ${qty}\n• Unidad: ${unit}\n• Confianza: ${confidence}%\n• Estado: Escuchado e Interpretado`,
            timestamp: timeStr,
            actionTaken: isAbnormal ? `Alerta IA: ${qty} ${unit} vs Promedio 9 ${unit}` : `Escuchado por Voz: ${qty} ${unit} (${product})`
          };

          setChatHistory((prev) => [...prev, userMsg, agentMsg]);
          setActiveAgentResponse(`✓ SMARTCOUNT AI escuchó la voz correctamente. Producto: ${product} | Cantidad: ${qty} | Unidad: ${unit} | Confianza: ${confidence}%. Haz clic en 'Botón Registrar' para sumarlo.`);
        }, 200);
      }, 200);
    }, 200);
  };

  // Handle Product Creation Request (Fallback)
  const handleRequestProductCreation = () => {
    handleOpenCreateProductModal();
  };

  // Handle Unit Mismatch Correction / Conversion
  const handleFixUnitMismatch = (convertedQty?: number, targetUnit?: string) => {
    if (!detectedInfo) return;
    const finalQty = convertedQty !== undefined ? convertedQty : detectedInfo.qty;
    const finalUnit = targetUnit || detectedInfo.unit;

    setDetectedInfo({
      ...detectedInfo,
      qty: finalQty,
      unit: finalUnit,
      statusType: 'normal',
      confidence: 98.0
    });

    setActiveAgentResponse(`Unidad ajustada a ${finalUnit}. Cantidad equivalente: ${finalQty} ${finalUnit}. Por favor presiona 'Botón Registrar'.`);
  };

  // ──── Handlers para Alerta Inteligente IA (Desviación Histórica) ────
  // 1. Confirmar Cantidad Anormal (e.g. Confirmar 90 cajas)
  const handleConfirmAbnormalQty = () => {
    if (!detectedInfo) return;
    const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const qtyToSave = detectedInfo.qty;

    setItems((prev) =>
      prev.map((item) => {
        if (item.code === detectedInfo.sku || item.productName.toLowerCase().includes('leche') || item.productName.toLowerCase().includes('arroz')) {
          const diff = qtyToSave - item.stockErp;
          return {
            ...item,
            countedQty: qtyToSave,
            status: diff === 0 ? 'coincide' : diff < 0 ? 'faltante' : 'sobrante',
            notes: `Confirmado auditor (Promedio ERP ${detectedInfo.historicalQty || 9} ${detectedInfo.unit} vs Conteo ${qtyToSave})`
          };
        }
        return item;
      })
    );

    const agentMsg: ChatMessage = {
      id: `agt-${Date.now()}`,
      sender: 'agent',
      text: `✓ Confirmado conteo de ${qtyToSave} ${detectedInfo.unit} para ${detectedInfo.productName}. Se registró en la planilla de auditoría.`,
      timestamp: timeStr,
      actionTaken: `Confirmado: ${qtyToSave} ${detectedInfo.unit} (${detectedInfo.productName})`
    };

    setChatHistory((prev) => [...prev, agentMsg]);
    setActiveAgentResponse(`✓ Se confirmó la cantidad de ${qtyToSave} ${detectedInfo.unit}. Registro guardado exitosamente.`);
    setDetectedInfo(null);
  };

  // 2. Corregir Cantidad (Apertura de modal y guardado)
  const handleOpenCorrectionModal = () => {
    if (!detectedInfo) return;
    setCorrectedQtyInput((detectedInfo.historicalQty || 9).toString());
    setIsCorrectionModalOpen(true);
  };

  const handleSaveCorrection = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!detectedInfo) return;
    const newQty = Number(correctedQtyInput) || (detectedInfo.historicalQty || 9);
    const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    setDetectedInfo({
      ...detectedInfo,
      qty: newQty,
      statusType: 'normal',
      confidence: 99.0
    });

    setIsCorrectionModalOpen(false);

    const agentMsg: ChatMessage = {
      id: `agt-${Date.now()}`,
      sender: 'agent',
      text: `✓ Cantidad corregida a ${newQty} ${detectedInfo.unit} (coincide con el promedio histórico del ERP).`,
      timestamp: timeStr,
      actionTaken: `Corregido: ${newQty} ${detectedInfo.unit}`
    };

    setChatHistory((prev) => [...prev, agentMsg]);
    setActiveAgentResponse(`✓ Cantidad corregida exitosamente a ${newQty} ${detectedInfo.unit}. Haz clic en 'Confirmar' para registrar.`);
  };

  // 3. Registrar Observación (Apertura de modal y guardado)
  const handleOpenObservationModal = () => {
    if (!detectedInfo) return;
    setObservationNoteInput('Sobrestock verificado por recepción de pedido masivo especial.');
    setIsObservationModalOpen(true);
  };

  const handleSaveObservation = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!detectedInfo) return;
    const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const qtyToSave = detectedInfo.qty;
    const note = observationNoteInput.trim() || 'Conteo verificado con observación de auditoría IA.';

    setItems((prev) =>
      prev.map((item) => {
        if (item.code === detectedInfo.sku || item.productName.toLowerCase().includes('leche') || item.productName.toLowerCase().includes('arroz')) {
          const diff = qtyToSave - item.stockErp;
          return {
            ...item,
            countedQty: qtyToSave,
            status: diff === 0 ? 'coincide' : diff < 0 ? 'faltante' : 'sobrante',
            notes: `Observación IA: ${note}`
          };
        }
        return item;
      })
    );

    const agentMsg: ChatMessage = {
      id: `agt-${Date.now()}`,
      sender: 'agent',
      text: `✓ Conteo de ${qtyToSave} ${detectedInfo.unit} guardado con Observación: "${note}".`,
      timestamp: timeStr,
      actionTaken: `Registrado con Observación: ${qtyToSave} ${detectedInfo.unit}`
    };

    setChatHistory((prev) => [...prev, agentMsg]);
    setActiveAgentResponse(`✓ Registro completado con observación registrada. Producto: ${detectedInfo.productName} (${qtyToSave} ${detectedInfo.unit}).`);
    setIsObservationModalOpen(false);
    setDetectedInfo(null);
  };

  // Process AI Prompt
  const handleSendAiPrompt = (textToSend?: string) => {
    const query = textToSend || aiTextInput;
    if (!query.trim()) return;

    const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const qLower = query.toLowerCase();
    
    // Add user message
    const userMsg: ChatMessage = {
      id: `usr-${Date.now()}`,
      sender: 'user',
      text: query,
      timestamp: timeStr
    };

    setChatHistory((prev) => [...prev, userMsg]);
    setAiTextInput('');
    setAiStatus('procesando');
    setActiveAgentResponse('🟡 Analizando dictado y extrayendo producto, cantidad y unidad...');

    setTimeout(() => {
      setAiStatus('validando');

      // 1. Natural dictation: "Cinco litros de aceite"
      if (qLower.includes('aceite') || qLower.includes('cinco litros')) {
        setDetectedInfo({
          sku: 'SKU-1011',
          productName: 'Aceite Vegetal Comestible Superior 1L',
          qty: 5,
          unit: 'Litros',
          confidence: 98.6,
          location: 'Estante A-02 / Alimentos',
          statusType: 'normal'
        });
        setAiStatus('registrado');
        setActiveAgentResponse('🔵 Producto Identificado: Aceite Vegetal (SKU-1011) | Cantidad: 5 | Unidad: Litros | Confianza: 98.6%. ¿Deseas confirmar el registro?');
      }
      // 2. Natural dictation: "Diez cajas de leche"
      else if (qLower.includes('leche') || qLower.includes('diez cajas')) {
        setDetectedInfo({
          sku: 'SKU-1020',
          productName: 'Leche Entera UHT 1L (Caja 12 unidades)',
          qty: 10,
          unit: 'Cajas',
          confidence: 99.2,
          location: 'Pasillo B-05 / Lácteos',
          statusType: 'normal'
        });
        setAiStatus('registrado');
        setActiveAgentResponse('🔵 Producto Identificado: Leche Entera (SKU-1020) | Cantidad: 10 | Unidad: Cajas | Confianza: 99.2%. ¿Deseas confirmar el registro?');
      }
      // 3. Natural dictation: "Treinta kilos de arroz"
      else if (qLower.includes('arroz') || qLower.includes('treinta kilos')) {
        setDetectedInfo({
          sku: 'SKU-1035',
          productName: 'Arroz Extra Grano Largo Saco 1kg',
          qty: 30,
          unit: 'Kilos',
          confidence: 97.8,
          location: 'Silo 3 / Granos',
          statusType: 'normal'
        });
        setAiStatus('registrado');
        setActiveAgentResponse('🔵 Producto Identificado: Arroz Extra (SKU-1035) | Cantidad: 30 | Unidad: Kilos | Confianza: 97.8%. ¿Deseas confirmar el registro?');
      }
      // 4. Case: Producto no existe -> AUTOMATIC POPUP FORM
      else if (qLower.includes('atun') || qLower.includes('producto no existe') || qLower.includes('atún') || qLower.includes('nuevo producto')) {
        const notFoundData: DetectedInfo = {
          sku: 'SKU-ATUN-170',
          productName: 'Atún en Lomo Conserva 170g',
          qty: 50,
          unit: 'Latas',
          confidence: 42.0,
          location: 'Zona de Recepción Temp',
          statusType: 'not_found'
        };
        setDetectedInfo(notFoundData);
        setAiStatus('registrado');
        setActiveAgentResponse('⚠️ Producto no encontrado en el catálogo del ERP. Se desplegó automáticamente el formulario emergente para crear el producto.');

        // Pre-fill popup form and trigger modal automatically
        setNewProductForm({
          code: 'SKU-ATUN-170',
          name: 'Atún en Lomo Conserva 170g',
          unit: 'Latas',
          cost: '2.80',
          supplier: 'Conservas & Alimentos del Mar S.A.',
          category: 'Abarrotes / Enlatados',
          warehouse: 'Bodega Principal A-01'
        });
        setIsCreateProductModalOpen(true);
      }
      // 5. Case: Bodega Inexistente -> AUTOMATIC POPUP WAREHOUSE FORM
      else if (qLower.includes('bodega') || qLower.includes('almacen') || qLower.includes('almacén') || qLower.includes('inexistente')) {
        const warehouseNotFoundData: DetectedInfo = {
          sku: 'BOD-NORTE-02',
          productName: 'Conteo en Bodega Norte Climatizada',
          qty: 100,
          unit: 'Cajas',
          confidence: 45.0,
          location: 'Bodega Norte (Inexistente en ERP)',
          statusType: 'not_found'
        };
        setDetectedInfo(warehouseNotFoundData);
        setAiStatus('registrado');
        setActiveAgentResponse('⚠️ Bodega no encontrada en el maestro del ERP. Se desplegó automáticamente la ventana emergente para crear la nueva bodega.');

        setNewWarehouseForm({
          code: 'BOD-NORTE-02',
          name: 'Bodega Norte Climatizada',
          manager: 'Carlos Mendoza',
          location: 'Zona Industrial Sector 4 - Galpón B',
          costCenter: 'CC-1020 Logística'
        });
        setIsCreateWarehouseModalOpen(true);
      }
      // 5. Case: Unidad no coincide
      else if (qLower.includes('galon') || qLower.includes('galón') || qLower.includes('unidad no coincide') || qLower.includes('caja de aceite')) {
        setDetectedInfo({
          sku: 'SKU-1011',
          productName: 'Aceite Vegetal Comestible Superior 1L',
          qty: 5,
          unit: 'Galones',
          confidence: 88.5,
          location: 'Estante A-02',
          statusType: 'unit_mismatch',
          mismatchDetail: 'El ERP registra este ítem en Litros, pero indicaste Galones.'
        });
        setAiStatus('registrado');
        setActiveAgentResponse('⚠️ Discrepancia de Unidad: Dictaste 5 Galones pero el ERP registra en Litros. Solicito corrección o conversión.');
      }
      // 6. Case: Cantidad Anormal / Desviación del Promedio Histórico (Ej: 90 cajas vs 9 cajas ERP)
      else if (qLower.includes('90') || qLower.includes('noventa') || qLower.includes('promedio') || qLower.includes('historico') || qLower.includes('histórico') || qLower.includes('5000') || qLower.includes('anormal')) {
        setDetectedInfo({
          sku: 'SKU-1020',
          productName: 'Leche Entera UHT 1L (Caja 12 unidades)',
          qty: 90,
          unit: 'cajas',
          confidence: 91.2,
          location: 'Pasillo B-05 / Lácteos',
          statusType: 'abnormal_qty',
          historicalQty: 9,
          mismatchDetail: 'El promedio histórico es 9 cajas. ¿Desea confirmar 90?'
        });
        setAiStatus('registrado');
        setActiveAgentResponse('⚠️ Posible Error Detectado por IA: El promedio histórico es 9 cajas. ¿Desea confirmar 90?');
      }
      // 7. General Fallback
      else if (qLower.includes('5041') || qLower.includes('servidor')) {
        setDetectedInfo({
          sku: 'SKU-5041',
          productName: 'Servidor Rackeable 2U Enterprise Gen11',
          qty: 12,
          unit: 'Unid',
          confidence: 99.1,
          location: 'RACK 04 - Datacenter',
          statusType: 'normal'
        });
        setAiStatus('registrado');
        setActiveAgentResponse('🔵 Detectado Servidor SKU-5041 con 12 unidades (Confianza: 99.1%).');
      } else {
        setDetectedInfo({
          sku: 'SKU-8841',
          productName: 'Cable Fibra Óptica Monomodo 24 hilos',
          qty: 1250,
          unit: 'Metro',
          confidence: 95.0,
          location: 'Carrete 4B',
          statusType: 'normal'
        });
        setAiStatus('registrado');
        setActiveAgentResponse(`🔵 Extracción completada para: "${query}". Revisa la información detectada a continuación.`);
      }
    }, 600);
  };

  // Calculate Summary Panel Metrics
  const totalSkus = items.length;
  const countedItemsCount = items.filter((i) => i.countedQty !== '').length;
  const pendingItemsCount = totalSkus - countedItemsCount;
  const discrepanciesCount = items.filter(
    (i) => i.status === 'faltante' || i.status === 'sobrante'
  ).length;

  const totalCountedUnits = items.reduce(
    (acc, curr) => acc + (typeof curr.countedQty === 'number' ? curr.countedQty : 0),
    0
  );

  const progressPct = Math.round((countedItemsCount / totalSkus) * 100);

  // Save Progress Toast
  const handleSaveProgress = () => {
    setSaveSuccessToast(true);
    setTimeout(() => setSaveSuccessToast(false), 3000);
  };

  return (
    <div className="space-y-6 pb-24">
      {/* Toast Notification */}
      {saveSuccessToast && (
        <div className="fixed top-20 right-8 z-50 bg-emerald-800 text-white px-5 py-3 rounded-xl shadow-2xl border border-emerald-600 flex items-center gap-3 animate-in fade-in slide-in-from-top-4 duration-200">
          <CheckCircle2 className="w-5 h-5 text-emerald-300" />
          <div>
            <p className="text-xs font-bold">Progreso Guardado con Éxito</p>
            <p className="text-[11px] text-emerald-200">Los datos del conteo y auditorías de voz están almacenados.</p>
          </div>
        </div>
      )}

      {/* ────────────────────────────
          1. ENCABEZADO DE CONTEO INTELIGENTE
      ──────────────────────────── */}
      <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm space-y-4">
        {/* Top Header Controls Bar */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <button
              onClick={onBack}
              className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 transition-colors cursor-pointer"
              title="Volver a la lista de inventarios"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>

            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold font-mono text-indigo-700 bg-indigo-50 px-2.5 py-0.5 rounded border border-indigo-100">
                  MÓDULO DE CONTEO INTELIGENTE
                </span>
                <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                  isPaused 
                    ? 'bg-amber-100 text-amber-800 border border-amber-200' 
                    : 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                }`}>
                  <span className={`w-2 h-2 rounded-full ${isPaused ? 'bg-amber-500' : 'bg-emerald-500 animate-ping'}`} />
                  {isPaused ? 'Pausado / En Espera' : 'En Conteo Físico'}
                </span>
              </div>
              <h1 className="text-xl font-bold text-slate-800 mt-1">{warehouseName}</h1>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-2.5 flex-wrap">
            <button
              onClick={handleSaveProgress}
              className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <Save className="w-4 h-4 text-slate-600" />
              <span>Guardar</span>
            </button>

            <button
              onClick={() => setIsPaused(!isPaused)}
              className={`px-4 py-2 rounded-xl font-bold text-xs transition-colors flex items-center gap-1.5 cursor-pointer ${
                isPaused 
                  ? 'bg-emerald-600 hover:bg-emerald-700 text-white' 
                  : 'bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200'
              }`}
            >
              {isPaused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
              <span>{isPaused ? 'Reanudar' : 'Pausar'}</span>
            </button>

            <button
              onClick={() => setIsFinalizeModalOpen(true)}
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs transition-all shadow-sm flex items-center gap-1.5 cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Finalizar Conteo</span>
            </button>
          </div>
        </div>

        {/* Metadata Details Row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs pt-1">
          <div className="flex items-center gap-2.5 p-3 rounded-xl bg-slate-50 border border-slate-100">
            <UserCheck className="w-4 h-4 text-indigo-600 shrink-0" />
            <div>
              <p className="text-[10px] uppercase font-bold text-slate-400">Responsable</p>
              <p className="font-semibold text-slate-800 truncate">{managerName}</p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 p-3 rounded-xl bg-slate-50 border border-slate-100">
            <Calendar className="w-4 h-4 text-indigo-600 shrink-0" />
            <div>
              <p className="text-[10px] uppercase font-bold text-slate-400">Fecha de Inicio</p>
              <p className="font-semibold text-slate-800 truncate">{startDate}</p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 p-3 rounded-xl bg-slate-50 border border-slate-100">
            <Clock className="w-4 h-4 text-indigo-600 shrink-0" />
            <div>
              <p className="text-[10px] uppercase font-bold text-slate-400">Hora de Inicio</p>
              <p className="font-semibold text-slate-800 truncate">{startTime}</p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 p-3 rounded-xl bg-indigo-50/70 border border-indigo-100">
            <Layers className="w-4 h-4 text-indigo-600 shrink-0" />
            <div className="flex-1">
              <div className="flex justify-between items-center">
                <p className="text-[10px] uppercase font-bold text-indigo-700">Avance Global</p>
                <p className="font-black text-indigo-900">{progressPct}%</p>
              </div>
              <div className="w-full bg-indigo-200/80 h-1.5 rounded-full overflow-hidden mt-1">
                <div 
                  className="bg-indigo-600 h-full rounded-full transition-all duration-300" 
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ────────────────────────────
          SPLIT VIEW: TABLA (65%) + PANEL LATERAL SMARTCOUNT AI (35%)
      ──────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* ────────────────────────────
            2. TABLA PRINCIPAL EDITABLE (7/12 cols)
        ──────────────────────────── */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden flex flex-col">
          {/* Table Header Controls */}
          <div className="p-4 bg-slate-50 border-b border-slate-100 flex items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <span className="font-bold text-xs text-slate-800 uppercase tracking-wider">
                Planilla de Registro de Conteo
              </span>
              <span className="text-[10px] text-slate-400 bg-slate-200/80 px-2 py-0.5 rounded font-mono font-bold">
                {items.length} SKUs en Lista
              </span>
            </div>

            <div className="text-[11px] text-slate-500 font-medium flex items-center gap-1.5">
              <Info className="w-3.5 h-3.5 text-indigo-600" />
              <span>Edición habilitada para <strong>Cantidad Contada</strong> y <strong>Observaciones</strong></span>
            </div>
          </div>

          {/* Table Container */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-100/70 text-slate-500 font-bold uppercase tracking-wider border-b border-slate-200/80 text-[10px]">
                <tr>
                  <th className="py-3.5 px-3">Código</th>
                  <th className="py-3.5 px-3 min-w-[160px]">Producto</th>
                  <th className="py-3.5 px-3 text-center">Unidad</th>
                  <th className="py-3.5 px-3 text-right">Stock ERP</th>
                  <th className="py-3.5 px-3 min-w-[100px] text-center bg-indigo-50/50 text-indigo-900 border-x border-indigo-100">
                    Cantidad Contada *
                  </th>
                  <th className="py-3.5 px-3 text-right">Diferencia</th>
                  <th className="py-3.5 px-3 text-center">Estado</th>
                  <th className="py-3.5 px-3 min-w-[150px]">Observaciones *</th>
                  <th className="py-3.5 px-3 text-center">Voz</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                {items.map((item) => {
                  const countedNum = typeof item.countedQty === 'number' ? item.countedQty : 0;
                  const diff = item.countedQty !== '' ? countedNum - item.stockErp : null;

                  return (
                    <tr 
                      key={item.id} 
                      className={`hover:bg-slate-50/80 transition-colors ${
                        selectedRowForVoice === item.code ? 'bg-indigo-50/40 ring-1 ring-indigo-300' : ''
                      }`}
                    >
                      {/* Código */}
                      <td className="py-3 px-3 font-mono font-bold text-slate-900">
                        {item.code}
                      </td>

                      {/* Producto */}
                      <td className="py-3 px-3">
                        <p className="font-bold text-slate-800 leading-tight">{item.productName}</p>
                        <p className="text-[10px] text-slate-400 mt-0.5">{item.category}</p>
                      </td>

                      {/* Unidad */}
                      <td className="py-3 px-3 text-center">
                        <span className="px-2 py-0.5 rounded bg-slate-100 text-[10px] font-bold text-slate-600">
                          {item.unit}
                        </span>
                      </td>

                      {/* Stock ERP */}
                      <td className="py-3 px-3 text-right font-bold text-slate-800">
                        {item.stockErp.toLocaleString()}
                      </td>

                      {/* Cantidad Contada (EDITABLE) */}
                      <td className="py-3 px-2 bg-indigo-50/30 border-x border-indigo-100/60">
                        <input
                          type="number"
                          min="0"
                          value={item.countedQty}
                          onChange={(e) => handleQtyChange(item.id, e.target.value)}
                          placeholder="—"
                          className="w-full text-center bg-white border border-indigo-200 rounded-lg px-2 py-1.5 font-bold text-xs text-indigo-950 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white shadow-xs"
                        />
                      </td>

                      {/* Diferencia */}
                      <td className="py-3 px-3 text-right font-bold">
                        {diff === null ? (
                          <span className="text-slate-300">—</span>
                        ) : diff === 0 ? (
                          <span className="text-emerald-600">0</span>
                        ) : diff < 0 ? (
                          <span className="text-rose-600">{diff}</span>
                        ) : (
                          <span className="text-amber-600">+{diff}</span>
                        )}
                      </td>

                      {/* Estado */}
                      <td className="py-3 px-3 text-center">
                        {item.status === 'coincide' && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-100 text-emerald-800">
                            <Check className="w-3 h-3" /> Coincide
                          </span>
                        )}
                        {item.status === 'faltante' && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-rose-100 text-rose-800">
                            <AlertCircle className="w-3 h-3" /> Faltante
                          </span>
                        )}
                        {item.status === 'sobrante' && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-100 text-amber-800">
                            <AlertTriangle className="w-3 h-3" /> Sobrante
                          </span>
                        )}
                        {item.status === 'pendiente' && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-slate-100 text-slate-500">
                            Pendiente
                          </span>
                        )}
                      </td>

                      {/* Observaciones (EDITABLE) */}
                      <td className="py-3 px-2">
                        <input
                          type="text"
                          value={item.notes}
                          onChange={(e) => handleNotesChange(item.id, e.target.value)}
                          placeholder="Añadir nota o hallazgo..."
                          className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:bg-white transition-all"
                        />
                      </td>

                      {/* Acción (Boton Micrófono por fila) */}
                      <td className="py-3 px-3 text-center">
                        <button
                          onClick={() => handleMicRowClick(item)}
                          className={`p-1.5 rounded-lg border transition-all cursor-pointer ${
                            selectedRowForVoice === item.code 
                              ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm' 
                              : 'bg-white hover:bg-indigo-50 border-slate-200 text-slate-500 hover:text-indigo-600'
                          }`}
                          title={`Dictar conteo por voz para ${item.code}`}
                        >
                          <Mic className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* ────────────────────────────
            3. PANEL LATERAL SMARTCOUNT AI (5/12 cols)
            ASISTENTE DE IA EMPRESARIAL
        ──────────────────────────── */}
        <div className="lg:col-span-5 bg-slate-100 text-slate-800 rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col p-4 max-h-[calc(100vh-220px)] sticky top-0">
          {/* Header Panel con Avatar del Agente & Estados Dinámicos */}
          <div className="p-3 bg-white rounded-xl border border-slate-200 flex flex-col gap-2 shrink-0">
            <div className="flex items-center justify-between">
              {/* Avatar CuentaVoz AI */}
              <div className="flex items-center gap-3">
                <div className="relative">
                  <div className="w-10 h-10 rounded-xl bg-[#1B3A6B] p-0.5 shadow-md">
                    <div className="w-full h-full bg-white rounded-lg flex items-center justify-center">
                      <Bot className="w-5 h-5 text-[#1B3A6B]" />
                    </div>
                  </div>
                  <span className="absolute -bottom-1 -right-1 w-3.5 h-3.5 rounded-full bg-emerald-500 border-2 border-white flex items-center justify-center text-[7px] text-white font-bold">
                    ✓
                  </span>
                </div>

                <div>
                  <h3 className="text-sm font-black tracking-wide text-[#1B3A6B] flex items-center gap-1.5">
                    CuentaVoz
                    <Sparkles className="w-3.5 h-3.5 text-[#E8A33D]" />
                  </h3>
                  <p className="text-[10px] text-slate-500 font-semibold">
                    Tu voz cuenta · Asistente de Conteo
                  </p>
                </div>
              </div>

              {/* Selector / Visualizador de Estado Actual */}
              <div className="flex flex-col items-end gap-1">
                <span className="text-[9px] font-extrabold uppercase tracking-widest text-slate-400">
                  Estado del Agente
                </span>
                
                {aiStatus === 'escuchando' && (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 shadow-xs">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                    🟢 Escuchando
                  </span>
                )}

                {aiStatus === 'procesando' && (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40 shadow-xs">
                    <RefreshCw className="w-3 h-3 text-amber-400 animate-spin" />
                    🟡 Procesando
                  </span>
                )}

                {aiStatus === 'validando' && (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-xs">
                    <Cpu className="w-3 h-3 text-cyan-400 animate-pulse" />
                    🔵 Validando
                  </span>
                )}

                {aiStatus === 'registrado' && (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-600/30 text-emerald-200 border border-emerald-500/40 shadow-xs">
                    <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                    ✅ Registrado
                  </span>
                )}
              </div>
            </div>

            {/* Quick Status State Switcher Buttons */}
            <div className="grid grid-cols-4 gap-1 pt-2 border-t border-slate-800/80">
              <button
                onClick={() => { setIsListening(true); setAiStatus('escuchando'); }}
                className={`py-1 text-[9px] font-bold rounded transition-colors text-center cursor-pointer ${
                  aiStatus === 'escuchando' ? 'bg-emerald-500/30 text-emerald-200 border border-emerald-500/50' : 'bg-slate-100 text-slate-500 hover:text-slate-700'
                }`}
              >
                🟢 Escuchando
              </button>

              <button
                onClick={() => setAiStatus('procesando')}
                className={`py-1 text-[9px] font-bold rounded transition-colors text-center cursor-pointer ${
                  aiStatus === 'procesando' ? 'bg-amber-500/30 text-amber-200 border border-amber-500/50' : 'bg-slate-100 text-slate-500 hover:text-slate-700'
                }`}
              >
                🟡 Procesando
              </button>

              <button
                onClick={() => setAiStatus('validando')}
                className={`py-1 text-[9px] font-bold rounded transition-colors text-center cursor-pointer ${
                  aiStatus === 'validando' ? 'bg-cyan-500/30 text-cyan-200 border border-cyan-500/50' : 'bg-slate-100 text-slate-500 hover:text-slate-700'
                }`}
              >
                🔵 Validando
              </button>

              <button
                onClick={() => setAiStatus('registrado')}
                className={`py-1 text-[9px] font-bold rounded transition-colors text-center cursor-pointer ${
                  aiStatus === 'registrado' ? 'bg-emerald-600/30 text-emerald-200 border border-emerald-500/50' : 'bg-slate-100 text-slate-500 hover:text-slate-700'
                }`}
              >
                ✅ Registrado
              </button>
            </div>
          </div>

          {/* Contenido scrollable del panel */}
          <div className="flex-1 overflow-y-auto space-y-3 custom-scrollbar pr-1">

          {/* Botón Grande de Micrófono */}
          <div className="bg-white border border-slate-200 p-4 rounded-xl flex flex-col items-center justify-center text-center space-y-3 relative overflow-hidden">
            {isListening && (
              <div className="absolute inset-0 bg-indigo-600/10 backdrop-blur-xs flex items-center justify-center pointer-events-none">
                <div className="w-28 h-28 rounded-full bg-indigo-500/20 animate-ping absolute" />
                <div className="w-20 h-20 rounded-full bg-indigo-500/30 animate-pulse absolute" />
              </div>
            )}

            <button
              onClick={toggleBigMic}
              className={`w-20 h-20 rounded-full flex items-center justify-center transition-all cursor-pointer relative z-10 shadow-2xl ${
                isListening
                  ? 'bg-rose-600 hover:bg-rose-500 text-white ring-8 ring-rose-500/30 scale-110'
                  : 'bg-indigo-500 hover:bg-indigo-400 text-white ring-4 ring-indigo-500/30 hover:scale-105'
              }`}
            >
              {isListening ? <MicOff className="w-8 h-8 animate-bounce" /> : <Mic className="w-8 h-8" />}
            </button>

            <div>
              <p className="text-xs font-bold text-[#1B3A6B]">
                {isListening ? 'Escuchando audio en tiempo real...' : 'Presiona el Micrófono para Dictar'}
              </p>
              <p className="text-[10px] text-slate-500 mt-0.5 font-medium">
                Dicta libremente: "En el estante RACK 04 conté 12 servidores Gen11"
              </p>
            </div>
          </div>

          {/* ────────────────────────────
              CAJA: SIMULAR COMANDO DE VOZ (NUEVA)
          ──────────────────────────── */}
          <div className="bg-white border border-slate-200 p-4 rounded-xl space-y-3 shadow-sm">
            <div className="flex items-center justify-between border-b border-slate-200 pb-2">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-lg bg-indigo-100 text-indigo-600">
                  <Volume2 className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs font-black text-[#1B3A6B] flex items-center gap-1.5">
                    Simular comando de voz
                    <Sparkles className="w-3 h-3 text-[#E8A33D]" />
                  </h4>
                  <p className="text-[10px] text-slate-500">
                    Ingresa o selecciona una frase hablada
                  </p>
                </div>
              </div>
              <span className="px-2 py-0.5 rounded-full text-[9px] font-extrabold bg-indigo-100 text-indigo-700 border border-indigo-200">
                VOICE AI
              </span>
            </div>

            {/* Ejemplos de frases sugeridas */}
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setVoiceSimInput('Cinco litros de aceite');
                  handleProcessVoiceSimulation('Cinco litros de aceite');
                }}
                className="text-[10px] font-semibold bg-slate-50 hover:bg-indigo-50 text-slate-600 hover:text-indigo-700 px-2.5 py-1 rounded-lg border border-slate-200 transition-colors cursor-pointer"
              >
                🗣️ Cinco litros de aceite
              </button>
              <button
                type="button"
                onClick={() => {
                  setVoiceSimInput('Diez kilos de arroz');
                  handleProcessVoiceSimulation('Diez kilos de arroz');
                }}
                className="text-[10px] font-semibold bg-slate-50 hover:bg-indigo-50 text-slate-600 hover:text-indigo-700 px-2.5 py-1 rounded-lg border border-slate-200 transition-colors cursor-pointer"
              >
                🗣️ Diez kilos de arroz
              </button>
              <button
                type="button"
                onClick={() => {
                  setVoiceSimInput('Veinte cajas de leche');
                  handleProcessVoiceSimulation('Veinte cajas de leche');
                }}
                className="text-[10px] font-semibold bg-slate-50 hover:bg-indigo-50 text-slate-600 hover:text-indigo-700 px-2.5 py-1 rounded-lg border border-slate-200 transition-colors cursor-pointer"
              >
                🗣️ Veinte cajas de leche
              </button>
            </div>

            {/* Input y Botón Procesar */}
            <div className="flex gap-2">
              <div className="relative flex-1">
                <input
                  type="text"
                  value={voiceSimInput}
                  onChange={(e) => setVoiceSimInput(e.target.value)}
                  placeholder="Ej: Cinco litros de aceite, Diez kilos de arroz, Veinte cajas de leche..."
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleProcessVoiceSimulation();
                  }}
                  className="w-full pl-8 pr-3 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-indigo-500"
                />
                <Mic className="w-3.5 h-3.5 text-indigo-400 absolute left-2.5 top-2.5" />
              </div>
              <button
                type="button"
                onClick={() => handleProcessVoiceSimulation()}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center gap-1.5 shrink-0 cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Procesar</span>
              </button>
            </div>

            {/* Panel de Interpretación de Voz de SMARTCOUNT AI */}
            {voiceSimResult && (
              <div className="p-3 bg-indigo-50 border border-indigo-200 rounded-xl space-y-2 text-xs text-slate-200 animate-fadeIn">
                <div className="flex items-center justify-between text-[10px] font-extrabold uppercase text-indigo-300 border-b border-indigo-800/60 pb-1.5">
                  <span className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Interpretación de Voz SMARTCOUNT AI</span>
                  </span>
                  <span className="text-slate-400 font-mono text-[9px] bg-slate-100 px-2 py-0.5 rounded-md border border-slate-200">
                    "{voiceSimResult.phrase}"
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs">
                  {/* Producto */}
                  <div className="col-span-2 bg-slate-50 p-2 rounded-lg border border-slate-800">
                    <span className="text-[9px] uppercase font-bold text-slate-400 block">Producto</span>
                    <span className="font-bold text-white text-xs">{voiceSimResult.product} <span className="text-indigo-400 font-mono">({voiceSimResult.sku})</span></span>
                  </div>

                  {/* Cantidad */}
                  <div className="bg-slate-50 p-2 rounded-lg border border-slate-800">
                    <span className="text-[9px] uppercase font-bold text-slate-400 block">Cantidad</span>
                    <span className="font-black text-emerald-400 text-sm">{voiceSimResult.qty.toLocaleString()}</span>
                  </div>

                  {/* Unidad */}
                  <div className="bg-slate-50 p-2 rounded-lg border border-slate-800">
                    <span className="text-[9px] uppercase font-bold text-slate-400 block">Unidad</span>
                    <span className="font-bold text-cyan-300 text-xs">{voiceSimResult.unit}</span>
                  </div>

                  {/* Confianza */}
                  <div className="bg-slate-50 p-2 rounded-lg border border-slate-800">
                    <span className="text-[9px] uppercase font-bold text-slate-400 block">Confianza</span>
                    <span className="font-bold text-amber-300 text-xs">{voiceSimResult.confidence}%</span>
                  </div>

                  {/* Estado */}
                  <div className="bg-slate-50 p-2 rounded-lg border border-slate-800">
                    <span className="text-[9px] uppercase font-bold text-slate-400 block">Estado</span>
                    <span className="font-extrabold text-indigo-300 text-[10px] leading-tight block">{voiceSimResult.status}</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Conversación Tipo ChatGPT */}
          <div className="space-y-2 flex-1">
            <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-slate-400 px-1">
              <span className="flex items-center gap-1.5">
                <Bot className="w-3.5 h-3.5 text-indigo-400" />
                <span>Conversación en Tiempo Real</span>
              </span>
              <span className="text-slate-500">{chatHistory.length} mensajes</span>
            </div>

            {/* Chat Messages Flow */}
            <div className="max-h-56 overflow-y-auto space-y-3 p-3 rounded-2xl bg-white border border-slate-200 custom-scrollbar">
              {chatHistory.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex items-start gap-2.5 ${
                    msg.sender === 'user' ? 'flex-row-reverse' : 'flex-row'
                  }`}
                >
                  {/* Avatar Icon */}
                  <div className={`w-7 h-7 rounded-xl flex items-center justify-center text-xs font-bold shrink-0 ${
                    msg.sender === 'user' 
                      ? 'bg-indigo-600 text-white shadow-md' 
                      : 'bg-slate-800 text-cyan-300 border border-slate-700 shadow-md'
                  }`}>
                    {msg.sender === 'user' ? <UserIcon className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                  </div>

                  {/* Message Bubble */}
                  <div className={`flex flex-col max-w-[82%] ${
                    msg.sender === 'user' ? 'items-end' : 'items-start'
                  }`}>
                    <div className="flex items-center gap-1.5 mb-1 text-[9px] text-slate-400">
                      <span className="font-bold text-slate-300">
                        {msg.sender === 'user' ? 'Auditor de Bodega' : 'SMARTCOUNT AI'}
                      </span>
                      <span>• {msg.timestamp}</span>
                    </div>

                    <div className={`p-3 rounded-2xl text-xs leading-relaxed ${
                      msg.sender === 'user'
                        ? 'bg-indigo-500 text-white rounded-tr-none shadow-md'
                        : 'bg-white text-slate-800 border border-slate-200 rounded-tl-none shadow-md'
                    }`}>
                      {msg.text}
                    </div>

                    {msg.actionTaken && (
                      <span className="mt-1.5 inline-flex items-center gap-1 text-[9px] font-mono font-bold text-emerald-300 bg-emerald-950/80 px-2 py-0.5 rounded-lg border border-emerald-800/80">
                        <Check className="w-3 h-3 text-emerald-400" /> {msg.actionTaken}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Caja "Información Detectada" con Botones Dinámicos */}
          {detectedInfo ? (
            <div className={`p-4 rounded-2xl shadow-xl space-y-3 relative overflow-hidden border transition-all ${
              detectedInfo.statusType === 'not_found'
                ? 'bg-amber-950/80 border-amber-500/50'
                : detectedInfo.statusType === 'unit_mismatch'
                ? 'bg-indigo-950/80 border-cyan-500/50'
                : detectedInfo.statusType === 'abnormal_qty'
                ? 'bg-rose-950/80 border-rose-500/60'
                : 'bg-white border-slate-200'
            }`}>
              <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-500/5 rounded-full blur-xl pointer-events-none" />

              {/* Header Title & Badge */}
              <div className="flex items-center justify-between border-b border-slate-800/80 pb-2">
                <div className="flex items-center gap-2">
                  <ShieldCheck className={`w-4 h-4 ${
                    detectedInfo.statusType === 'abnormal_qty' ? 'text-rose-400 animate-bounce' : 'text-cyan-400'
                  }`} />
                  <span className="text-xs font-black text-white tracking-wide uppercase">
                    Información Detectada
                  </span>
                </div>

                <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold border ${
                  detectedInfo.confidence >= 90
                    ? 'bg-emerald-950 text-emerald-300 border-emerald-500/40'
                    : 'bg-amber-950 text-amber-300 border-amber-500/40'
                }`}>
                  Confianza: {detectedInfo.confidence}%
                </span>
              </div>

              {/* Data Grid */}
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="col-span-2 bg-slate-50 p-2.5 rounded-xl border border-slate-800/80">
                  <p className="text-[9px] uppercase font-bold text-slate-400">Producto Encontrado</p>
                  <p className="font-bold text-slate-100 text-xs mt-0.5 leading-snug">
                    {detectedInfo.productName} <span className="text-indigo-400 font-mono">({detectedInfo.sku})</span>
                  </p>
                </div>

                <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-800/80">
                  <p className="text-[9px] uppercase font-bold text-slate-400">Cantidad</p>
                  <p className={`font-black text-sm mt-0.5 ${
                    detectedInfo.statusType === 'abnormal_qty' ? 'text-rose-400' : 'text-emerald-400'
                  }`}>
                    {detectedInfo.qty.toLocaleString()} <span className="text-xs font-semibold text-slate-300">{detectedInfo.unit}</span>
                  </p>
                </div>

                <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-800/80">
                  <p className="text-[9px] uppercase font-bold text-slate-400">Unidad</p>
                  <p className="font-bold text-slate-200 text-xs mt-0.5">
                    {detectedInfo.unit}
                  </p>
                </div>
              </div>

              {/* ────────────────────────────
                  SECCIÓN: VALIDACIONES INTELIGENTES (NUEVA)
              ──────────────────────────── */}
              <div className="pt-2 border-t border-slate-800 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <Cpu className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
                    <span className="text-[11px] font-black uppercase tracking-wider text-cyan-300">
                      Validaciones Inteligentes
                    </span>
                  </div>
                  <span className="text-[9px] font-bold text-indigo-300 bg-indigo-950 px-2 py-0.5 rounded-full border border-indigo-800/60 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-ping" />
                    Análisis IA en Vivo
                  </span>
                </div>

                {/* Grid de Tarjetas de Validación Automatizadas */}
                <div className="grid grid-cols-1 gap-2 text-xs">
                  {/* Tarjeta 1: Producto Encontrado */}
                  <div className={`p-2.5 rounded-xl border flex items-start gap-2.5 transition-all ${
                    detectedInfo.statusType === 'not_found'
                      ? 'bg-rose-950/50 border-rose-500/50 text-rose-200'
                      : 'bg-emerald-950/40 border-emerald-500/40 text-emerald-200'
                  }`}>
                    <div className={`p-1.5 rounded-lg shrink-0 mt-0.5 ${
                      detectedInfo.statusType === 'not_found' ? 'bg-rose-900/80 text-rose-300' : 'bg-emerald-900/80 text-emerald-300'
                    }`}>
                      {detectedInfo.statusType === 'not_found' ? <XCircle className="w-4 h-4" /> : <CheckCircle2 className="w-4 h-4" />}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-xs text-white">Producto Encontrado</span>
                        <span className={`text-[9px] font-extrabold px-2 py-0.5 rounded-full border ${
                          detectedInfo.statusType === 'not_found'
                            ? 'bg-rose-950 text-rose-300 border-rose-500/50'
                            : 'bg-emerald-950 text-emerald-300 border-emerald-500/50'
                        }`}>
                          {detectedInfo.statusType === 'not_found' ? '🔴 No Hallado' : '🟢 Verde (100%)'}
                        </span>
                      </div>
                      <p className="text-[10px] text-slate-300 mt-0.5 leading-tight">
                        {detectedInfo.statusType === 'not_found' 
                          ? `No catalogado en el maestro ERP: "${detectedInfo.productName}"`
                          : `Identificado exitosamente en catálogo: ${detectedInfo.productName}`
                        }
                      </p>
                    </div>
                  </div>

                  {/* Tarjeta 2: Unidad Correcta */}
                  <div className={`p-2.5 rounded-xl border flex items-start gap-2.5 transition-all ${
                    detectedInfo.statusType === 'unit_mismatch'
                      ? 'bg-rose-950/50 border-rose-500/50 text-rose-200'
                      : detectedInfo.statusType === 'not_found'
                      ? 'bg-amber-950/50 border-amber-500/50 text-amber-200'
                      : 'bg-emerald-950/40 border-emerald-500/40 text-emerald-200'
                  }`}>
                    <div className={`p-1.5 rounded-lg shrink-0 mt-0.5 ${
                      detectedInfo.statusType === 'unit_mismatch'
                        ? 'bg-rose-900/80 text-rose-300'
                        : detectedInfo.statusType === 'not_found'
                        ? 'bg-amber-900/80 text-amber-300'
                        : 'bg-emerald-900/80 text-emerald-300'
                    }`}>
                      {detectedInfo.statusType === 'unit_mismatch' ? <AlertCircle className="w-4 h-4" /> : <Check className="w-4 h-4" />}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-xs text-white">Unidad Correcta</span>
                        <span className={`text-[9px] font-extrabold px-2 py-0.5 rounded-full border ${
                          detectedInfo.statusType === 'unit_mismatch'
                            ? 'bg-rose-950 text-rose-300 border-rose-500/50'
                            : detectedInfo.statusType === 'not_found'
                            ? 'bg-amber-950 text-amber-300 border-amber-500/50'
                            : 'bg-emerald-950 text-emerald-300 border-emerald-500/50'
                        }`}>
                          {detectedInfo.statusType === 'unit_mismatch'
                            ? '🔴 Rojo (Discrepancia)'
                            : detectedInfo.statusType === 'not_found'
                            ? '🟡 Amarillo (Por Verificar)'
                            : '🟢 Verde (Coincide)'
                          }
                        </span>
                      </div>
                      <p className="text-[10px] text-slate-300 mt-0.5 leading-tight">
                        {detectedInfo.statusType === 'unit_mismatch'
                          ? `Dictaste ${detectedInfo.unit}, pero el ERP requiere unidad Litros`
                          : `Unidad dictada '${detectedInfo.unit}' coincide con la ficha de producto`
                        }
                      </p>
                    </div>
                  </div>

                  {/* Tarjeta 3: Cantidad dentro del Histórico */}
                  <div className={`p-2.5 rounded-xl border flex items-start gap-2.5 transition-all ${
                    detectedInfo.statusType === 'abnormal_qty'
                      ? 'bg-rose-950/50 border-rose-500/50 text-rose-200'
                      : detectedInfo.statusType === 'not_found'
                      ? 'bg-amber-950/50 border-amber-500/50 text-amber-200'
                      : 'bg-emerald-950/40 border-emerald-500/40 text-emerald-200'
                  }`}>
                    <div className={`p-1.5 rounded-lg shrink-0 mt-0.5 ${
                      detectedInfo.statusType === 'abnormal_qty'
                        ? 'bg-rose-900/80 text-rose-300'
                        : detectedInfo.statusType === 'not_found'
                        ? 'bg-amber-900/80 text-amber-300'
                        : 'bg-emerald-900/80 text-emerald-300'
                    }`}>
                      {detectedInfo.statusType === 'abnormal_qty' ? <AlertTriangle className="w-4 h-4" /> : <Zap className="w-4 h-4" />}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-xs text-white">Cantidad dentro del Histórico</span>
                        <span className={`text-[9px] font-extrabold px-2 py-0.5 rounded-full border ${
                          detectedInfo.statusType === 'abnormal_qty'
                            ? 'bg-rose-950 text-rose-300 border-rose-500/50'
                            : detectedInfo.statusType === 'not_found'
                            ? 'bg-amber-950 text-amber-300 border-amber-500/50'
                            : 'bg-emerald-950 text-emerald-300 border-emerald-500/50'
                        }`}>
                          {detectedInfo.statusType === 'abnormal_qty'
                            ? '🔴 Rojo (Anomalía +400%)'
                            : detectedInfo.statusType === 'not_found'
                            ? '🟡 Amarillo (Sin Historial)'
                            : '🟢 Verde (Histórico Ok)'
                          }
                        </span>
                      </div>
                      <p className="text-[10px] text-slate-300 mt-0.5 leading-tight">
                        {detectedInfo.statusType === 'abnormal_qty'
                          ? `Cantidad ${detectedInfo.qty.toLocaleString()} excede ampliamente el promedio histórico`
                          : `Cantidad dentro del rango habitual de auditoría`
                        }
                      </p>
                    </div>
                  </div>

                  {/* Tarjeta 4: Producto Nuevo */}
                  <div className={`p-2.5 rounded-xl border flex items-start gap-2.5 transition-all ${
                    detectedInfo.statusType === 'not_found'
                      ? 'bg-amber-950/50 border-amber-500/50 text-amber-200'
                      : 'bg-emerald-950/40 border-emerald-500/40 text-emerald-200'
                  }`}>
                    <div className={`p-1.5 rounded-lg shrink-0 mt-0.5 ${
                      detectedInfo.statusType === 'not_found' ? 'bg-amber-900/80 text-amber-300' : 'bg-emerald-900/80 text-emerald-300'
                    }`}>
                      {detectedInfo.statusType === 'not_found' ? <Sparkles className="w-4 h-4" /> : <CheckCircle2 className="w-4 h-4" />}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-xs text-white">Producto Nuevo</span>
                        <span className={`text-[9px] font-extrabold px-2 py-0.5 rounded-full border ${
                          detectedInfo.statusType === 'not_found'
                            ? 'bg-amber-950 text-amber-300 border-amber-500/50'
                            : 'bg-emerald-950 text-emerald-300 border-emerald-500/50'
                        }`}>
                          {detectedInfo.statusType === 'not_found' ? '🟡 Amarillo (Alta Solicitada)' : '🟢 Verde (Existente)'}
                        </span>
                      </div>
                      <p className="text-[10px] text-slate-300 mt-0.5 leading-tight">
                        {detectedInfo.statusType === 'not_found'
                          ? `Detectado como material no catalogado. Opción de solicitud de alta disponible.`
                          : `El producto ya existe en el maestro de materiales ERP`
                        }
                      </p>
                    </div>
                  </div>

                  {/* Tarjeta 5: Diferencia contra ERP */}
                  <div className={`p-2.5 rounded-xl border flex items-start gap-2.5 transition-all ${
                    detectedInfo.statusType === 'abnormal_qty' || detectedInfo.statusType === 'not_found'
                      ? 'bg-rose-950/50 border-rose-500/50 text-rose-200'
                      : detectedInfo.statusType === 'unit_mismatch'
                      ? 'bg-amber-950/50 border-amber-500/50 text-amber-200'
                      : 'bg-emerald-950/40 border-emerald-500/40 text-emerald-200'
                  }`}>
                    <div className={`p-1.5 rounded-lg shrink-0 mt-0.5 ${
                      detectedInfo.statusType === 'abnormal_qty' || detectedInfo.statusType === 'not_found'
                        ? 'bg-rose-900/80 text-rose-300'
                        : detectedInfo.statusType === 'unit_mismatch'
                        ? 'bg-amber-900/80 text-amber-300'
                        : 'bg-emerald-900/80 text-emerald-300'
                    }`}>
                      {detectedInfo.statusType === 'abnormal_qty' || detectedInfo.statusType === 'not_found' ? <AlertCircle className="w-4 h-4" /> : <Check className="w-4 h-4" />}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-xs text-white">Diferencia contra ERP</span>
                        <span className={`text-[9px] font-extrabold px-2 py-0.5 rounded-full border ${
                          detectedInfo.statusType === 'abnormal_qty' || detectedInfo.statusType === 'not_found'
                            ? 'bg-rose-950 text-rose-300 border-rose-500/50'
                            : detectedInfo.statusType === 'unit_mismatch'
                            ? 'bg-amber-950 text-amber-300 border-amber-500/50'
                            : 'bg-emerald-950 text-emerald-300 border-emerald-500/50'
                        }`}>
                          {detectedInfo.statusType === 'abnormal_qty'
                            ? '🔴 Rojo (Diferencia +400%)'
                            : detectedInfo.statusType === 'not_found'
                            ? '🔴 Rojo (Sin Stock ERP)'
                            : detectedInfo.statusType === 'unit_mismatch'
                            ? '🟡 Amarillo (Reconversión)'
                            : '🟢 Verde (Sin Descalce)'
                          }
                        </span>
                      </div>
                      <p className="text-[10px] text-slate-300 mt-0.5 leading-tight">
                        {detectedInfo.statusType === 'abnormal_qty'
                          ? `Excedente masivo detectado en comparación con las existencias en ERP`
                          : detectedInfo.statusType === 'unit_mismatch'
                          ? `Comparación pendiente de ajuste por conversión de unidad`
                          : `Conteo coincide con las existencias registradas en el ERP`
                        }
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Special Context Messages */}
              {detectedInfo.statusType === 'not_found' && (
                <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-[11px] text-amber-200 space-y-1">
                  <p className="font-bold text-amber-300 flex items-center gap-1">
                    <AlertTriangle className="w-3.5 h-3.5" /> ¿Producto no registrado?
                  </p>
                  <p className="text-[10px] text-amber-100/90 leading-tight">
                    El ítem dictado no figura en la planilla. ¿Deseas solicitar su alta al administrador de inventarios?
                  </p>
                </div>
              )}

              {detectedInfo.statusType === 'unit_mismatch' && (
                <div className="p-2.5 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-[11px] text-cyan-200 space-y-1">
                  <p className="font-bold text-cyan-300 flex items-center gap-1">
                    <Info className="w-3.5 h-3.5" /> Discrepancia de Unidad
                  </p>
                  <p className="text-[10px] text-cyan-100/90 leading-tight">
                    {detectedInfo.mismatchDetail} ¿Deseas convertir automáticamente a Litros o corregir la unidad?
                  </p>
                </div>
              )}

              {detectedInfo.statusType === 'abnormal_qty' && (
                <div className="p-3.5 rounded-2xl bg-gradient-to-br from-slate-950 via-rose-950/80 to-slate-950 border-2 border-rose-500/70 text-rose-200 space-y-2.5 shadow-2xl relative overflow-hidden">
                  <div className="flex items-center justify-between border-b border-rose-500/30 pb-2">
                    <div className="flex items-center gap-2">
                      <div className="p-1.5 rounded-lg bg-rose-500/20 text-rose-300 border border-rose-500/40">
                        <AlertTriangle className="w-5 h-5 animate-bounce text-rose-400" />
                      </div>
                      <div>
                        <h4 className="text-sm font-black text-white flex items-center gap-1.5">
                          ⚠️ Posible Error Detectado
                        </h4>
                        <span className="text-[9px] font-extrabold uppercase text-rose-300 tracking-wider">
                          Alerta Generada por IA • Auditoría ERP
                        </span>
                      </div>
                    </div>
                    <span className="px-2 py-0.5 rounded-full text-[9px] font-black bg-rose-500/30 text-rose-200 border border-rose-500/40 font-mono">
                      ALERTA HISTÓRICA
                    </span>
                  </div>

                  <div className="p-3 bg-slate-900/90 border border-rose-500/30 rounded-xl space-y-1">
                    <p className="text-xs text-slate-200 font-medium">
                      El promedio histórico es <span className="font-extrabold text-amber-300 underline">{detectedInfo.historicalQty || 9} {detectedInfo.unit}</span>.
                    </p>
                    <p className="text-xs font-bold text-white">
                      ¿Desea confirmar <span className="font-black text-rose-300 text-sm underline">{detectedInfo.qty}</span>?
                    </p>
                  </div>
                </div>
              )}

              {/* Action Buttons: Conditional per State */}
              <div className="grid grid-cols-2 gap-2 pt-1">
                {detectedInfo.statusType === 'not_found' ? (
                  <>
                    <button
                      onClick={handleRequestProductCreation}
                      className="col-span-2 py-2.5 px-3 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs transition-all shadow-lg flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Sparkles className="w-4 h-4" />
                      <span>Solicitar Crear Producto</span>
                    </button>
                    <button
                      onClick={handleCancelDetectedInfo}
                      className="col-span-2 py-2 px-3 rounded-xl bg-slate-800 text-slate-300 font-bold text-xs hover:bg-slate-700"
                    >
                      Cancelar
                    </button>
                  </>
                ) : detectedInfo.statusType === 'unit_mismatch' ? (
                  <>
                    <button
                      onClick={() => handleFixUnitMismatch(19, 'Litros')}
                      className="py-2.5 px-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-[11px] transition-all shadow-lg flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>Convertir a Litros (19L)</span>
                    </button>

                    <button
                      onClick={() => handleFixUnitMismatch(5, 'Litros')}
                      className="py-2.5 px-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-[11px] border border-slate-700 flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>Corregir Unidad</span>
                    </button>
                  </>
                ) : detectedInfo.statusType === 'abnormal_qty' ? (
                  <div className="col-span-2 grid grid-cols-3 gap-1.5">
                    <button
                      type="button"
                      onClick={handleConfirmAbnormalQty}
                      className="py-2.5 px-1 rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-emerald-500 hover:to-emerald-400 text-white font-black text-[11px] transition-all shadow-lg flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                      <span>Confirmar</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleOpenCorrectionModal}
                      className="py-2.5 px-1 rounded-xl bg-gradient-to-r from-cyan-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-500 text-white font-black text-[11px] transition-all shadow-lg flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <RefreshCw className="w-3.5 h-3.5 shrink-0" />
                      <span>Corregir</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleOpenObservationModal}
                      className="py-2.5 px-1 rounded-xl bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 text-white font-black text-[11px] transition-all shadow-lg flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <FileText className="w-3.5 h-3.5 shrink-0" />
                      <span>Registrar Obs.</span>
                    </button>
                  </div>
                ) : (
                  <>
                    <button
                      onClick={handleConfirmDetectedInfo}
                      className="py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition-all shadow-lg flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Botón Registrar</span>
                    </button>

                    <button
                      onClick={handleCancelDetectedInfo}
                      className="py-2.5 px-3 rounded-xl bg-slate-800 hover:bg-rose-950/60 text-slate-300 hover:text-rose-200 border border-slate-700 hover:border-rose-800 font-bold text-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <XCircle className="w-4 h-4" />
                      <span>Botón Cancelar</span>
                    </button>
                  </>
                )}
              </div>
            </div>
          ) : (
            /* Empty State for Detected Info */
            <div className="p-4 rounded-2xl bg-white border border-slate-200 text-center text-xs text-slate-400 space-y-2">
              <Sparkles className="w-5 h-5 text-indigo-400 mx-auto animate-pulse" />
              <p className="font-semibold text-slate-300">Sin información pendiente por confirmar</p>
              <p className="text-[10px] text-slate-500">Dicta un nuevo conteo por voz o prueba los comandos sugeridos abajo.</p>
            </div>
          )}

          {/* Alertas Inteligentes */}
          <div className="space-y-2 pt-2 border-t border-slate-800">
            <p className="text-[10px] font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>Alertas Inteligentes de Auditoría</span>
            </p>

            <div className="p-3 rounded-xl bg-amber-950/40 border border-amber-500/30 text-amber-200 text-xs space-y-1">
              <p className="font-bold text-[11px] text-amber-300">Desviación en Transceptor (SKU-2049)</p>
              <p className="text-[10px] text-amber-200/80 leading-tight">
                Se registró una diferencia de -12 unidades. Excede la tolerancia corporativa (5%). Se sugiere reconteo en estante B-12.
              </p>
            </div>
          </div>

          {/* Sugerencias Rápidas de Dictado */}
          <div className="space-y-1.5">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Ejemplos de Frases Dictadas</p>
            <div className="flex flex-wrap gap-1.5">
              <button
                onClick={() => handleSendAiPrompt('Cinco litros de aceite')}
                className="text-[10px] font-semibold bg-slate-50 hover:bg-indigo-50 text-slate-600 hover:text-indigo-700 px-2.5 py-1 rounded-lg border border-slate-700 transition-colors cursor-pointer"
              >
                🗣️ "Cinco litros de aceite"
              </button>
              <button
                onClick={() => handleSendAiPrompt('Diez cajas de leche')}
                className="text-[10px] font-semibold bg-slate-50 hover:bg-indigo-50 text-slate-600 hover:text-indigo-700 px-2.5 py-1 rounded-lg border border-slate-700 transition-colors cursor-pointer"
              >
                🗣️ "Diez cajas de leche"
              </button>
              <button
                onClick={() => handleSendAiPrompt('Treinta kilos de arroz')}
                className="text-[10px] font-semibold bg-slate-50 hover:bg-indigo-50 text-slate-600 hover:text-indigo-700 px-2.5 py-1 rounded-lg border border-slate-700 transition-colors cursor-pointer"
              >
                🗣️ "Treinta kilos de arroz"
              </button>
              <button
                onClick={() => handleSendAiPrompt('Atún en lata (no existe)')}
                className="text-[10px] font-semibold bg-slate-800 hover:bg-amber-900/60 text-slate-300 hover:text-amber-200 px-2.5 py-1 rounded-lg border border-slate-700 transition-colors cursor-pointer"
              >
                ❓ Producto no existe
              </button>
              <button
                onClick={() => handleSendAiPrompt('Bodega 5 Norte (no existe)')}
                className="text-[10px] font-semibold bg-slate-50 hover:bg-indigo-50 text-slate-600 hover:text-indigo-700 px-2.5 py-1 rounded-lg border border-slate-700 transition-colors cursor-pointer"
              >
                🏬 Bodega no existe
              </button>
              <button
                onClick={() => handleSendAiPrompt('Cinco galones de aceite')}
                className="text-[10px] font-semibold bg-slate-800 hover:bg-cyan-900/60 text-slate-300 hover:text-cyan-200 px-2.5 py-1 rounded-lg border border-slate-700 transition-colors cursor-pointer"
              >
                ⚖️ Unidad no coincide
              </button>
              <button
                onClick={() => handleSendAiPrompt('Cinco mil kilos de arroz')}
                className="text-[10px] font-semibold bg-slate-800 hover:bg-rose-900/60 text-slate-300 hover:text-rose-200 px-2.5 py-1 rounded-lg border border-slate-700 transition-colors cursor-pointer"
              >
                ⚠️ Cantidad Anormal
              </button>
            </div>
          </div>

          {/* Input & Botón Confirmar Registro */}
          <div className="pt-2 border-t border-slate-800 space-y-2">
            <div className="relative">
              <input
                type="text"
                value={aiTextInput}
                onChange={(e) => setAiTextInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSendAiPrompt()}
                placeholder="Escribe un comando o transcripción..."
                className="w-full bg-white border border-slate-200 rounded-xl pl-3 pr-10 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 shadow-inner"
              />
              <button
                onClick={() => handleSendAiPrompt()}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-indigo-400 hover:text-indigo-200 cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </div>

            <button
              onClick={() => handleSendAiPrompt()}
              className="w-full py-2.5 rounded-xl bg-[#1B3A6B] hover:bg-[#2A4F8A] text-white font-bold text-xs transition-colors shadow-lg flex items-center justify-center gap-2 cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Confirmar Registro</span>
            </button>
          </div>
          </div>{/* cierre del scroll wrapper */}
        </div>
      </div>

      {/* ────────────────────────────
          4. PANEL INFERIOR (Sticky Bottom Metrics)
      ──────────────────────────── */}
      <div className="fixed bottom-0 left-0 right-0 z-30 bg-white/95 backdrop-blur-md border-t border-slate-200 px-6 py-3.5 shadow-2xl">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          {/* Metrics Blocks */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-8 w-full md:w-auto">
            {/* Contados */}
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-emerald-50 text-emerald-600 font-bold shrink-0">
                <Check className="w-5 h-5" />
              </div>
              <div>
                <p className="text-[10px] uppercase font-bold text-slate-400">Productos Contados</p>
                <p className="text-sm font-black text-slate-800">
                  {countedItemsCount} <span className="text-xs text-slate-400 font-semibold">/ {totalSkus} SKUs</span>
                </p>
              </div>
            </div>

            {/* Pendientes */}
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-slate-100 text-slate-600 font-bold shrink-0">
                <Clock className="w-5 h-5" />
              </div>
              <div>
                <p className="text-[10px] uppercase font-bold text-slate-400">Pendientes</p>
                <p className="text-sm font-black text-slate-800">{pendingItemsCount} SKUs</p>
              </div>
            </div>

            {/* Diferencias */}
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-rose-50 text-rose-600 font-bold shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <p className="text-[10px] uppercase font-bold text-slate-400">Diferencias Detectadas</p>
                <p className="text-sm font-black text-rose-600">{discrepanciesCount} SKUs</p>
              </div>
            </div>

            {/* Tiempo Transcurrido */}
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-indigo-50 text-indigo-600 font-bold shrink-0">
                <RefreshCw className="w-5 h-5 animate-spin" />
              </div>
              <div>
                <p className="text-[10px] uppercase font-bold text-slate-400">Tiempo Transcurrido</p>
                <p className="text-sm font-mono font-black text-indigo-950">{formatTime(elapsedSeconds)}</p>
              </div>
            </div>
          </div>

          {/* Progress Bar & Percentage */}
          <div className="w-full md:w-64 space-y-1">
            <div className="flex justify-between items-center text-xs">
              <span className="font-bold text-slate-600">Progreso General</span>
              <span className="font-black text-indigo-600">{progressPct}%</span>
            </div>
            <div className="w-full h-3 bg-slate-200/80 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-indigo-600 to-indigo-500 rounded-full transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* FINALIZE COUNT MODAL */}
      {isFinalizeModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl border border-slate-100 p-6 space-y-4">
            <div className="flex items-center gap-3 text-indigo-600">
              <div className="p-3 bg-indigo-100 rounded-xl">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-800">Finalizar Toma Física</h3>
                <p className="text-xs text-slate-500">Se consolidarán las diferencias y generará el informe de auditoría.</p>
              </div>
            </div>

            <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 text-xs space-y-2">
              <div className="flex justify-between">
                <span className="text-slate-500">SKUs Contados:</span>
                <span className="font-bold text-slate-800">{countedItemsCount} / {totalSkus}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Diferencias Encontradas:</span>
                <span className="font-bold text-rose-600">{discrepanciesCount} SKUs</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Unidades Totales Contadas:</span>
                <span className="font-bold text-indigo-900">{totalCountedUnits.toLocaleString()}</span>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={() => setIsFinalizeModalOpen(false)}
                className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={() => {
                  setIsFinalizeModalOpen(false);
                  
                  // Map items to AuditItem format for Administrator review
                  const auditItems: AuditItem[] = items.map((item) => {
                    const counted = item.countedQty === '' ? 0 : Number(item.countedQty);
                    const diff = counted - item.stockErp;
                    let st: 'matched' | 'discrepancy_low' | 'discrepancy_high' = 'matched';
                    if (diff < 0) st = 'discrepancy_low';
                    if (diff > 0) st = 'discrepancy_high';

                    return {
                      id: item.id,
                      sku: item.code,
                      name: item.productName,
                      unit: item.unit,
                      theoreticalStock: item.stockErp,
                      physicalStock: counted,
                      difference: diff,
                      notes: item.notes || (diff === 0 ? 'Sin novedades.' : `Diferencia de ${diff} ${item.unit} registrada por Auxiliar.`),
                      status: st
                    };
                  });

                  if (onFinishConteo) {
                    onFinishConteo(sessionData, auditItems);
                  }
                  onBack();
                }}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-500 hover:to-indigo-600 text-white font-bold text-xs transition-all shadow-md flex items-center gap-1.5 cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Sí, Finalizar y Enviar a Auditoría</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ────────────────────────────
          MODAL EMERGENTE: CREAR NUEVO PRODUCTO (SMARTCOUNT AI)
      ──────────────────────────── */}
      {isCreateProductModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto animate-fadeIn">
          <div className="bg-slate-900 border border-amber-500/50 w-full max-w-xl rounded-2xl shadow-2xl overflow-hidden my-8 space-y-0">
            {/* Modal Header */}
            <div className="bg-gradient-to-r from-amber-950 via-slate-900 to-indigo-950 p-5 border-b border-amber-500/30 flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-amber-500/20 text-amber-400 rounded-xl border border-amber-500/40">
                  <Sparkles className="w-6 h-6 animate-pulse" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-black text-white">Alta de Nuevo Producto</h3>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-500/20 text-amber-300 border border-amber-500/40 uppercase">
                      SMARTCOUNT AI
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Producto no hallado en el catálogo ERP. Ingresa la ficha para darlo de alta automáticamente.
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsCreateProductModalOpen(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body: Form */}
            <form onSubmit={handleCreateProductSubmit} className="p-6 space-y-4 text-xs">
              <div className="p-3 bg-amber-500/10 border border-amber-500/20 rounded-xl text-amber-200 text-xs flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
                <span>
                  Al hacer clic en <strong>Crear Producto</strong>, el ítem se agregará al catálogo y retornarás al conteo con la conversación abierta.
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* 1. Código */}
                <div className="space-y-1">
                  <label className="block text-[11px] font-bold text-slate-300">
                    Código <span className="text-rose-400">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={newProductForm.code}
                    onChange={(e) => setNewProductForm({ ...newProductForm, code: e.target.value })}
                    placeholder="Ej: SKU-ATUN-170"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-white font-mono placeholder-slate-500 focus:outline-none focus:border-amber-500"
                  />
                </div>

                {/* 2. Nombre */}
                <div className="space-y-1 sm:col-span-1">
                  <label className="block text-[11px] font-bold text-slate-300">
                    Nombre <span className="text-rose-400">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={newProductForm.name}
                    onChange={(e) => setNewProductForm({ ...newProductForm, name: e.target.value })}
                    placeholder="Ej: Atún en Lomo Conserva 170g"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
                  />
                </div>

                {/* 3. Unidad */}
                <div className="space-y-1">
                  <label className="block text-[11px] font-bold text-slate-300">
                    Unidad <span className="text-rose-400">*</span>
                  </label>
                  <select
                    value={newProductForm.unit}
                    onChange={(e) => setNewProductForm({ ...newProductForm, unit: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-white focus:outline-none focus:border-amber-500 cursor-pointer"
                  >
                    <option value="Latas">Latas</option>
                    <option value="Cajas">Cajas</option>
                    <option value="Litros">Litros</option>
                    <option value="Kilos">Kilos</option>
                    <option value="Unid">Unid (Unidades)</option>
                    <option value="Metros">Metros</option>
                    <option value="Bultos">Bultos</option>
                  </select>
                </div>

                {/* 4. Costo */}
                <div className="space-y-1">
                  <label className="block text-[11px] font-bold text-slate-300">
                    Costo ($) <span className="text-rose-400">*</span>
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={newProductForm.cost}
                    onChange={(e) => setNewProductForm({ ...newProductForm, cost: e.target.value })}
                    placeholder="Ej: 2.80"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-white font-mono placeholder-slate-500 focus:outline-none focus:border-amber-500"
                  />
                </div>

                {/* 5. Proveedor */}
                <div className="space-y-1 sm:col-span-2">
                  <label className="block text-[11px] font-bold text-slate-300">
                    Proveedor
                  </label>
                  <input
                    type="text"
                    value={newProductForm.supplier}
                    onChange={(e) => setNewProductForm({ ...newProductForm, supplier: e.target.value })}
                    placeholder="Ej: Conservas & Alimentos del Mar S.A."
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
                  />
                </div>

                {/* 6. Categoría */}
                <div className="space-y-1">
                  <label className="block text-[11px] font-bold text-slate-300">
                    Categoría
                  </label>
                  <input
                    type="text"
                    value={newProductForm.category}
                    onChange={(e) => setNewProductForm({ ...newProductForm, category: e.target.value })}
                    placeholder="Ej: Abarrotes / Enlatados"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
                  />
                </div>

                {/* 7. Bodega */}
                <div className="space-y-1">
                  <label className="block text-[11px] font-bold text-slate-300">
                    Bodega
                  </label>
                  <input
                    type="text"
                    value={newProductForm.warehouse}
                    onChange={(e) => setNewProductForm({ ...newProductForm, warehouse: e.target.value })}
                    placeholder="Ej: Bodega Principal A-01"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              {/* Modal Footer Buttons */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsCreateProductModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-xs transition-colors cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-black text-xs transition-all shadow-lg flex items-center gap-2 cursor-pointer"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Crear Producto</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ────────────────────────────
          MODAL EMERGENTE: CREAR NUEVA BODEGA (SMARTCOUNT AI)
      ──────────────────────────── */}
      {isCreateWarehouseModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto animate-fadeIn">
          <div className="bg-slate-900 border border-indigo-500/50 w-full max-w-xl rounded-2xl shadow-2xl overflow-hidden my-8 space-y-0">
            {/* Modal Header */}
            <div className="bg-gradient-to-r from-indigo-950 via-slate-900 to-purple-950 p-5 border-b border-indigo-500/30 flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-indigo-500/20 text-indigo-400 rounded-xl border border-indigo-500/40">
                  <Warehouse className="w-6 h-6 animate-pulse" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-black text-white">Alta de Nueva Bodega</h3>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-indigo-500/20 text-indigo-300 border border-indigo-500/40 uppercase">
                      SMARTCOUNT AI
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Bodega no registrada en el ERP. Completa la ficha para darla de alta y continuar con el conteo.
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsCreateWarehouseModalOpen(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body: Form */}
            <form onSubmit={handleCreateWarehouseSubmit} className="p-6 space-y-4 text-xs">
              <div className="p-3 bg-indigo-500/10 border border-indigo-500/20 rounded-xl text-indigo-200 text-xs flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-indigo-400 shrink-0" />
                <span>
                  Al hacer clic en <strong>Guardar</strong>, se creará la nueva bodega y la conversación con SMARTCOUNT AI continuará abierta para seguir el inventario.
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* 1. Código */}
                <div className="space-y-1">
                  <label className="block text-[11px] font-bold text-slate-300">
                    Código <span className="text-rose-400">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={newWarehouseForm.code}
                    onChange={(e) => setNewWarehouseForm({ ...newWarehouseForm, code: e.target.value })}
                    placeholder="Ej: BOD-NORTE-02"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-white font-mono placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                  />
                </div>

                {/* 2. Nombre */}
                <div className="space-y-1">
                  <label className="block text-[11px] font-bold text-slate-300">
                    Nombre <span className="text-rose-400">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={newWarehouseForm.name}
                    onChange={(e) => setNewWarehouseForm({ ...newWarehouseForm, name: e.target.value })}
                    placeholder="Ej: Bodega Norte Climatizada"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                  />
                </div>

                {/* 3. Responsable */}
                <div className="space-y-1 sm:col-span-2">
                  <label className="block text-[11px] font-bold text-slate-300">
                    Responsable <span className="text-rose-400">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={newWarehouseForm.manager}
                    onChange={(e) => setNewWarehouseForm({ ...newWarehouseForm, manager: e.target.value })}
                    placeholder="Ej: Carlos Mendoza"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                  />
                </div>

                {/* 4. Ubicación */}
                <div className="space-y-1 sm:col-span-2">
                  <label className="block text-[11px] font-bold text-slate-300">
                    Ubicación
                  </label>
                  <input
                    type="text"
                    value={newWarehouseForm.location}
                    onChange={(e) => setNewWarehouseForm({ ...newWarehouseForm, location: e.target.value })}
                    placeholder="Ej: Zona Industrial Sector 4 - Galpón B"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                  />
                </div>

                {/* 5. Centro de Costos */}
                <div className="space-y-1 sm:col-span-2">
                  <label className="block text-[11px] font-bold text-slate-300">
                    Centro de Costos
                  </label>
                  <input
                    type="text"
                    value={newWarehouseForm.costCenter}
                    onChange={(e) => setNewWarehouseForm({ ...newWarehouseForm, costCenter: e.target.value })}
                    placeholder="Ej: CC-1020 Logística"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              {/* Modal Footer Buttons */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsCreateWarehouseModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-xs transition-colors cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-indigo-500 to-indigo-600 hover:from-indigo-400 hover:to-indigo-500 text-white font-black text-xs transition-all shadow-lg flex items-center gap-2 cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Guardar</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ────────────────────────────
          MODAL 1: CORREGIR CANTIDAD (ALERTA INTELIGENTE IA)
      ──────────────────────────── */}
      {isCorrectionModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto animate-fadeIn">
          <div className="bg-slate-900 border border-cyan-500/50 w-full max-w-md rounded-2xl shadow-2xl overflow-hidden my-8 space-y-0">
            {/* Modal Header */}
            <div className="bg-gradient-to-r from-cyan-950 via-slate-900 to-indigo-950 p-5 border-b border-cyan-500/30 flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-cyan-500/20 text-cyan-400 rounded-xl border border-cyan-500/40">
                  <RefreshCw className="w-6 h-6 animate-spin" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-black text-white">Corregir Cantidad Dictada</h3>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 uppercase">
                      IA AUDIT
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Ajusta la cantidad según el promedio histórico o reconteo verificado.
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsCorrectionModalOpen(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleSaveCorrection} className="p-6 space-y-4 text-xs">
              <div className="p-3 bg-cyan-500/10 border border-cyan-500/20 rounded-xl text-cyan-200 text-xs flex items-center gap-2">
                <Info className="w-4 h-4 text-cyan-400 shrink-0" />
                <span>
                  El promedio histórico de este ítem en el ERP es de <strong>{detectedInfo?.historicalQty || 9} {detectedInfo?.unit || 'cajas'}</strong>.
                </span>
              </div>

              <div className="space-y-1.5">
                <label className="block text-[11px] font-bold text-slate-300">
                  Cantidad Corregida <span className="text-rose-400">*</span>
                </label>
                <input
                  type="number"
                  required
                  min="0"
                  value={correctedQtyInput}
                  onChange={(e) => setCorrectedQtyInput(e.target.value)}
                  className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-white font-mono text-sm focus:outline-none focus:border-cyan-500 font-bold"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsCorrectionModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-xs transition-colors cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-white font-black text-xs transition-all shadow-lg flex items-center gap-1.5 cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Guardar Corrección</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ────────────────────────────
          MODAL 2: REGISTRAR OBSERVACIÓN (ALERTA INTELIGENTE IA)
      ──────────────────────────── */}
      {isObservationModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto animate-fadeIn">
          <div className="bg-slate-900 border border-amber-500/50 w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden my-8 space-y-0">
            {/* Modal Header */}
            <div className="bg-gradient-to-r from-amber-950 via-slate-900 to-orange-950 p-5 border-b border-amber-500/30 flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-amber-500/20 text-amber-400 rounded-xl border border-amber-500/40">
                  <FileText className="w-6 h-6 animate-bounce" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-black text-white">Registrar Observación de Auditoría</h3>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-500/20 text-amber-300 border border-amber-500/40 uppercase">
                      IA JUSTIFICATION
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Justifica la diferencia respecto al histórico ERP ({detectedInfo?.qty} {detectedInfo?.unit} vs {detectedInfo?.historicalQty || 9} prom.).
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsObservationModalOpen(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleSaveObservation} className="p-6 space-y-4 text-xs">
              <div className="space-y-1.5">
                <label className="block text-[11px] font-bold text-slate-300">
                  Sugerencias Rápidas de Justificación:
                </label>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => setObservationNoteInput('Sobrestock verificado por recepción de pedido masivo especial.')}
                    className="text-[10px] font-semibold bg-slate-800 hover:bg-amber-900/50 text-slate-300 hover:text-amber-200 px-2.5 py-1 rounded-lg border border-slate-700 transition-colors cursor-pointer"
                  >
                    📦 Pedido Masivo Especial
                  </button>
                  <button
                    type="button"
                    onClick={() => setObservationNoteInput('Reconteo físico auditado y validado en pallet secundario por supervisor.')}
                    className="text-[10px] font-semibold bg-slate-800 hover:bg-amber-900/50 text-slate-300 hover:text-amber-200 px-2.5 py-1 rounded-lg border border-slate-700 transition-colors cursor-pointer"
                  >
                    🔍 Reconteo Físico Auditado
                  </button>
                  <button
                    type="button"
                    onClick={() => setObservationNoteInput('Mercadería de importación recibida sin ingresar aún en sistema ERP.')}
                    className="text-[10px] font-semibold bg-slate-800 hover:bg-amber-900/50 text-slate-300 hover:text-amber-200 px-2.5 py-1 rounded-lg border border-slate-700 transition-colors cursor-pointer"
                  >
                    🚢 Importación Reciente
                  </button>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-[11px] font-bold text-slate-300">
                  Detalle de la Observación <span className="text-rose-400">*</span>
                </label>
                <textarea
                  required
                  rows={3}
                  value={observationNoteInput}
                  onChange={(e) => setObservationNoteInput(e.target.value)}
                  placeholder="Escribe el motivo de la diferencia..."
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsObservationModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-xs transition-colors cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-400 hover:to-orange-500 text-slate-950 font-black text-xs transition-all shadow-lg flex items-center gap-1.5 cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>Guardar y Registrar</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

