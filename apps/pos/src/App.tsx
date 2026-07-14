import { useState, useEffect, useRef } from 'react';
import { IndexedDbStore } from './infrastructure/offline/IndexedDbStore.js';
import { OfflineManager, VentaOfflinePayload } from './infrastructure/offline/OfflineManager.js';

const dbStore = new IndexedDbStore();
const offlineManager = new OfflineManager(dbStore);

interface Product {
  id: string;
  codigo_barras: string;
  nombre: string;
  precio_unitario: number;
  stock_real: number;
  unidad_medida: string;
}

interface CartItem {
  product: Product;
  cantidad: number;
}

export function App() {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [searchQuery, setSearchQuery] = useState('');
  const [products, setProducts] = useState<Product[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [tipoComprobante, setTipoComprobante] = useState<'BOLETA' | 'FACTURA' | 'TICKET_CONTROL_INTERNO'>('BOLETA');
  const [medioPago, setMedioPago] = useState<'EFECTIVO' | 'TARJETA' | 'YAPE_PLIN'>('EFECTIVO');
  const [montoPagado, setMontoPagado] = useState<string>('');
  const [queueLength, setQueueLength] = useState(0);
  const [syncMessage, setSyncMessage] = useState('');
  const [notification, setNotification] = useState<{ text: string; type: 'success' | 'warning' | 'error' } | null>(null);

  const searchInputRef = useRef<HTMLInputElement>(null);

  // Carga inicial y listeners de red
  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      showNotification('Conexión a internet restablecida.', 'success');
      autoSync();
    };
    const handleOffline = () => {
      setIsOnline(false);
      showNotification('Operando en modo contingencia Offline.', 'warning');
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Cargar catálogo local inicial e inicializar cola offline
    loadLocalCatalog();
    updateQueueLength();

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Monitor de teclas rápidas (F2, F4, Ctrl+Enter, Esc)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'F2') {
        e.preventDefault();
        searchInputRef.current?.focus();
      } else if (e.key === 'F4') {
        e.preventDefault();
        setTipoComprobante(prev => {
          if (prev === 'BOLETA') return 'FACTURA';
          if (prev === 'FACTURA') return 'TICKET_CONTROL_INTERNO';
          return 'BOLETA';
        });
        showNotification('Tipo de comprobante cambiado.', 'success');
      } else if (e.key === 'Enter' && e.ctrlKey) {
        e.preventDefault();
        handleCobrar();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        limpiarVenta();
        showNotification('Formulario de venta limpiado.', 'warning');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [cart, medioPago, montoPagado, tipoComprobante]);

  const showNotification = (text: string, type: 'success' | 'warning' | 'error') => {
    setNotification({ text, type });
    setTimeout(() => setNotification(null), 4000);
  };

  const loadLocalCatalog = async () => {
    try {
      const cached = await dbStore.getProductosCached();
      if (cached.length > 0) {
        setProducts(cached);
      } else {
        // Cargar catálogo semilla si está vacío
        const seedProducts: Product[] = [
          { id: 'p-1', codigo_barras: '7750123456789', nombre: 'Cemento Sol 42.5kg', precio_unitario: 28.50, stock_real: 150, unidad_medida: 'UNIDAD' },
          { id: 'p-2', codigo_barras: '7750123456790', nombre: 'Fierro Corrugado 1/2 Aceros Arequipa', precio_unitario: 42.00, stock_real: 80, unidad_medida: 'UNIDAD' },
          { id: 'p-3', codigo_barras: '7750123456791', nombre: 'Arena Fina (M3)', precio_unitario: 65.00, stock_real: 25, unidad_medida: 'M3' },
          { id: 'p-4', codigo_barras: '7750123456792', nombre: 'Pintura Látex Pato Blanco (Balde)', precio_unitario: 48.00, stock_real: 12, unidad_medida: 'UNIDAD' }
        ];
        await dbStore.cacheProductos(seedProducts);
        setProducts(seedProducts);
      }
    } catch {
      showNotification('Error al cargar catálogo local.', 'error');
    }
  };

  const updateQueueLength = async () => {
    const queue = await dbStore.getOfflineQueue();
    setQueueLength(queue.length);
  };

  const autoSync = async () => {
    setSyncMessage('Sincronizando ventas pendientes...');
    const result = await offlineManager.sincronizarCola();
    updateQueueLength();
    if (result.total > 0) {
      showNotification(`Sincronización completada. Éxito: ${result.exitosas}, Desvíos: ${result.desviadas}`, 'success');
    }
    setSyncMessage('');
  };

  const pullCatalogFromServer = async () => {
    if (!isOnline) {
      showNotification('No es posible sincronizar catálogo sin conexión.', 'error');
      return;
    }
    setSyncMessage('Sincronizando catálogo con el servidor...');
    const success = await offlineManager.sincronizarCatalogo();
    if (success) {
      await loadLocalCatalog();
      showNotification('Catálogo actualizado desde el servidor.', 'success');
    } else {
      showNotification('Fallo al actualizar catálogo (usando caché local).', 'warning');
    }
    setSyncMessage('');
  };

  // Agregar al carrito
  const addToCart = (product: Product) => {
    const existing = cart.find(item => item.product.id === product.id);
    if (existing) {
      if (existing.cantidad + 1 > product.stock_real) {
        showNotification('No hay suficiente stock físico registrado.', 'error');
        return;
      }
      setCart(cart.map(item => 
        item.product.id === product.id ? { ...item, cantidad: item.cantidad + 1 } : item
      ));
    } else {
      if (product.stock_real < 1) {
        showNotification('Producto sin stock disponible.', 'error');
        return;
      }
      setCart([...cart, { product, cantidad: 1 }]);
    }
    showNotification(`${product.nombre} añadido.`, 'success');
  };

  const updateCantidad = (productId: string, val: number) => {
    if (val <= 0) {
      setCart(cart.filter(item => item.product.id !== productId));
      return;
    }
    const item = cart.find(i => i.product.id === productId);
    if (item && val > item.product.stock_real) {
      showNotification('Excede el stock disponible.', 'error');
      return;
    }
    setCart(cart.map(i => i.product.id === productId ? { ...i, cantidad: val } : i));
  };

  const removeFromCart = (productId: string) => {
    setCart(cart.filter(item => item.product.id !== productId));
  };

  const calcularTotal = () => {
    return cart.reduce((acc, item) => acc + (item.product.precio_unitario * item.cantidad), 0);
  };

  const getVuelto = () => {
    const total = calcularTotal();
    const pagado = parseFloat(montoPagado) || 0;
    return Math.max(0, pagado - total);
  };

  const handleCobrar = async () => {
    if (cart.length === 0) {
      showNotification('El carrito está vacío.', 'error');
      return;
    }

    const total = calcularTotal();
    const pagado = medioPago === 'EFECTIVO' ? (parseFloat(montoPagado) || 0) : total;

    if (medioPago === 'EFECTIVO' && pagado < total) {
      showNotification('El monto pagado es menor al total de la venta.', 'error');
      return;
    }

    const payload: VentaOfflinePayload = {
      venta_id: 'v-' + Date.now(),
      operario_id: 'oper-cajero-cusi',
      tipo_comprobante: tipoComprobante,
      medio_pago: medioPago,
      total: Math.round(total * 100) / 100,
      monto_pagado: Math.round(pagado * 100) / 100,
      vuelto: Math.round(getVuelto() * 100) / 100,
      created_at: new Date().toISOString(),
      items: cart.map(i => ({
        producto_id: i.product.id,
        cantidad: i.cantidad,
        precio_unitario: i.product.precio_unitario
      }))
    };

    try {
      const res = await offlineManager.procesarCobro(payload);
      updateQueueLength();
      if (res.offline) {
        showNotification('Venta registrada en cola offline.', 'warning');
      } else {
        showNotification('Venta procesada y cobrada con éxito.', 'success');
      }
      limpiarVenta();
    } catch (error: any) {
      showNotification(`Error: ${error.message}`, 'error');
    }
  };

  const limpiarVenta = () => {
    setCart([]);
    setMontoPagado('');
  };

  const totalVenta = calcularTotal();
  const searchFiltered = products.filter(p => 
    p.nombre.toLowerCase().includes(searchQuery.toLowerCase()) || 
    p.codigo_barras.includes(searchQuery)
  );

  return (
    <div style={{ height: '100vh', display: 'flex', flexDirection: 'column', backgroundColor: 'var(--color-bg-primary)', color: 'var(--color-text-primary)' }}>
      {/* NOTIFICACIONES EMERGENTES */}
      {notification && (
        <div style={{
          position: 'fixed',
          top: '20px',
          right: '20px',
          padding: '14px 20px',
          borderRadius: '8px',
          zIndex: 1000,
          fontWeight: 'bold',
          boxShadow: '0 4px 12px rgba(0,0,0,0.5)',
          backgroundColor: notification.type === 'success' ? 'var(--color-success)' : notification.type === 'warning' ? 'var(--color-warning)' : 'var(--color-danger)',
          color: '#ffffff',
          transition: 'all 0.3s ease'
        }}>
          {notification.text}
        </div>
      )}

      {/* CABECERA */}
      <header style={{ 
        height: '60px', 
        backgroundColor: 'var(--color-surface)', 
        borderBottom: '1px solid #334155',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 25px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
          <h1 style={{ fontSize: '20px', fontWeight: 800, background: 'linear-gradient(to right, #60a5fa, #3b82f6)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            FerreKusi Terminal POS
          </h1>
          {syncMessage && (
            <span style={{ fontSize: '12px', color: 'var(--color-warning)', animation: 'pulse 1.5s infinite' }}>
              • {syncMessage}
            </span>
          )}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '20px', fontSize: '13px' }}>
          <button 
            onClick={pullCatalogFromServer}
            style={{
              padding: '6px 12px',
              borderRadius: '6px',
              backgroundColor: '#475569',
              border: 'none',
              color: 'white',
              cursor: 'pointer',
              fontWeight: 'bold'
            }}>
            Sincronizar Catálogo
          </button>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span>Red:</span>
            <span style={{ 
              fontWeight: 'bold', 
              color: isOnline ? 'var(--color-success)' : 'var(--color-danger)' 
            }}>
              {isOnline ? 'Online' : 'Offline'}
            </span>
          </div>

          <div>Cola Offline: <span style={{ fontWeight: 'bold', color: queueLength > 0 ? 'var(--color-warning)' : 'var(--color-text-secondary)' }}>{queueLength}</span></div>
          <div>Caja: <span style={{ color: 'var(--color-success)', fontWeight: 'bold' }}>ABIERTA</span></div>
          <div>Operario: <span style={{ color: 'var(--color-text-secondary)' }}>Cajero Principal</span></div>
        </div>
      </header>

      {/* SECCIÓN PRINCIPAL */}
      <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
        
        {/* PANEL IZQUIERDO: BÚSQUEDA Y CATÁLOGO */}
        <main style={{ width: '60%', padding: '25px', display: 'flex', flexDirection: 'column', gap: '20px', overflowY: 'auto' }}>
          <div>
            <label style={{ display: 'block', marginBottom: '8px', color: 'var(--color-text-secondary)', fontSize: '14px', fontWeight: '500' }}>
              Buscar Producto [F2]
            </label>
            <input 
              ref={searchInputRef}
              type="text" 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Escanee código de barras o escriba nombre del producto..." 
              style={{
                width: '100%',
                padding: '14px',
                borderRadius: '8px',
                border: '1px solid #475569',
                backgroundColor: 'var(--color-surface)',
                color: 'var(--color-text-primary)',
                fontSize: '16px',
                outline: 'none',
                boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.2)'
              }}
            />
          </div>

          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <h3 style={{ fontSize: '16px', color: 'var(--color-text-secondary)', borderBottom: '1px solid #334155', paddingBottom: '8px' }}>
              Productos Disponibles ({searchFiltered.length})
            </h3>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {searchFiltered.map(p => (
                <div 
                  key={p.id}
                  onClick={() => addToCart(p)}
                  style={{
                    padding: '15px',
                    borderRadius: '8px',
                    backgroundColor: 'var(--color-surface)',
                    border: '1px solid #334155',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    cursor: 'pointer',
                    transition: 'transform 0.15s ease, background-color 0.15s ease'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = '#2d3748';
                    e.currentTarget.style.transform = 'translateY(-2px)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = 'var(--color-surface)';
                    e.currentTarget.style.transform = 'translateY(0)';
                  }}>
                  <div>
                    <div style={{ fontWeight: 'bold' }}>{p.nombre}</div>
                    <div style={{ fontSize: '12px', color: 'var(--color-text-secondary)' }}>EAN: {p.codigo_barras} | Stock: {p.stock_real} {p.unidad_medida}</div>
                  </div>
                  <div style={{ fontSize: '16px', fontWeight: 'bold', color: '#60a5fa' }}>
                    S/. {p.precio_unitario.toFixed(2)}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </main>

        {/* PANEL DERECHO: CARRITO Y PAGO */}
        <aside style={{ width: '40%', padding: '25px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', backgroundColor: 'rgba(30, 41, 59, 0.4)', borderLeft: '1px solid #334155' }}>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', flex: 1, overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #334155', paddingBottom: '10px' }}>
              <h3 style={{ fontSize: '18px' }}>Detalle de Venta</h3>
              <select 
                value={tipoComprobante} 
                onChange={(e) => setTipoComprobante(e.target.value as any)}
                style={{
                  backgroundColor: 'var(--color-surface)',
                  color: 'white',
                  border: '1px solid #475569',
                  padding: '5px 10px',
                  borderRadius: '4px'
                }}>
                <option value="BOLETA">Boleta</option>
                <option value="FACTURA">Factura</option>
                <option value="TICKET_CONTROL_INTERNO">Control Interno [F4]</option>
              </select>
            </div>

            {cart.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '60px 0', color: 'var(--color-text-secondary)' }}>
                No hay productos en el carrito.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {cart.map(item => (
                  <div key={item.product.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px', backgroundColor: 'var(--color-surface)', borderRadius: '6px' }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: '500', fontSize: '14px' }}>{item.product.nombre}</div>
                      <div style={{ fontSize: '12px', color: 'var(--color-text-secondary)' }}>S/. {item.product.precio_unitario.toFixed(2)} c/u</div>
                    </div>
                    
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <input 
                        type="number" 
                        value={item.cantidad}
                        onChange={(e) => updateCantidad(item.product.id, parseFloat(e.target.value) || 0)}
                        style={{
                          width: '60px',
                          padding: '5px',
                          backgroundColor: 'var(--color-bg-primary)',
                          border: '1px solid #475569',
                          color: 'white',
                          borderRadius: '4px',
                          textAlign: 'center'
                        }}
                      />
                      <button 
                        onClick={() => removeFromCart(item.product.id)}
                        style={{
                          backgroundColor: 'transparent',
                          border: 'none',
                          color: 'var(--color-danger)',
                          cursor: 'pointer',
                          fontWeight: 'bold'
                        }}>
                        ✕
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* TOTAL Y PROCESO DE COBRO */}
          <div style={{ borderTop: '1px solid #334155', paddingTop: '20px', display: 'flex', flexDirection: 'column', gap: '15px' }}>
            
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: '10px' }}>
              <div style={{ flex: 1 }}>
                <label style={{ display: 'block', fontSize: '12px', color: 'var(--color-text-secondary)', marginBottom: '5px' }}>Medio de Pago</label>
                <select 
                  value={medioPago} 
                  onChange={(e) => setMedioPago(e.target.value as any)}
                  style={{
                    width: '100%',
                    padding: '10px',
                    backgroundColor: 'var(--color-surface)',
                    color: 'white',
                    border: '1px solid #475569',
                    borderRadius: '6px'
                  }}>
                  <option value="EFECTIVO">Efectivo</option>
                  <option value="TARJETA">Tarjeta de Débito/Crédito</option>
                  <option value="YAPE_PLIN">Yape / Plin</option>
                </select>
              </div>

              {medioPago === 'EFECTIVO' && (
                <div style={{ width: '50%' }}>
                  <label style={{ display: 'block', fontSize: '12px', color: 'var(--color-text-secondary)', marginBottom: '5px' }}>Monto Entregado</label>
                  <input 
                    type="number"
                    value={montoPagado}
                    onChange={(e) => setMontoPagado(e.target.value)}
                    placeholder="S/. 0.00"
                    style={{
                      width: '100%',
                      padding: '10px',
                      backgroundColor: 'var(--color-surface)',
                      color: 'white',
                      border: '1px solid #475569',
                      borderRadius: '6px',
                      fontSize: '16px'
                    }}
                  />
                </div>
              )}
            </div>

            {medioPago === 'EFECTIVO' && totalVenta > 0 && (
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', color: 'var(--color-success)' }}>
                <span>Vuelto a entregar:</span>
                <span style={{ fontWeight: 'bold' }}>S/. {getVuelto().toFixed(2)}</span>
              </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '22px', fontWeight: '800' }}>
              <span>Total:</span>
              <span style={{ color: '#60a5fa' }}>S/. {totalVenta.toFixed(2)}</span>
            </div>

            <button 
              onClick={handleCobrar}
              disabled={cart.length === 0}
              style={{
                width: '100%',
                padding: '16px',
                borderRadius: '8px',
                border: 'none',
                backgroundColor: cart.length > 0 ? '#2563eb' : '#475569',
                color: 'white',
                fontSize: '16px',
                fontWeight: 'bold',
                cursor: cart.length > 0 ? 'pointer' : 'not-allowed',
                transition: 'background-color 0.2s ease'
              }}>
              Cobrar Venta [Ctrl+Enter]
            </button>
          </div>
        </aside>
      </div>

      {/* GUÍA DE TECLAS RÁPIDAS */}
      <footer style={{ 
        height: '45px', 
        backgroundColor: 'var(--color-surface)', 
        borderTop: '1px solid #334155',
        display: 'flex',
        alignItems: 'center',
        padding: '0 25px',
        fontSize: '12px',
        color: 'var(--color-text-secondary)',
        gap: '25px'
      }}>
        <span><kbd style={{ backgroundColor: '#475569', padding: '2px 6px', borderRadius: '4px', color: 'white', marginRight: '5px' }}>F2</kbd> Enfocar buscador</span>
        <span><kbd style={{ backgroundColor: '#475569', padding: '2px 6px', borderRadius: '4px', color: 'white', marginRight: '5px' }}>F4</kbd> Rotar comprobante</span>
        <span><kbd style={{ backgroundColor: '#475569', padding: '2px 6px', borderRadius: '4px', color: 'white', marginRight: '5px' }}>Ctrl + Enter</kbd> Cobrar</span>
        <span><kbd style={{ backgroundColor: '#475569', padding: '2px 6px', borderRadius: '4px', color: 'white', marginRight: '5px' }}>Esc</kbd> Limpiar todo</span>
      </footer>
    </div>
  );
}

export default App;
