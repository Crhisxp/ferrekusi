import { useState, useEffect } from 'react';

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
  const [products, setProducts] = useState<Product[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [telefonoContacto, setTelefonoContacto] = useState('');
  const [modalidadEntrega, setModalidadEntrega] = useState<'RECOJO_TIENDA' | 'DESPACHO_OBRA'>('RECOJO_TIENDA');
  const [direccionDespacho, setDireccionDespacho] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [notification, setNotification] = useState<{ text: string; type: 'success' | 'error' } | null>(null);
  
  // Guardar datos del pedido procesado exitosamente para mostrar al cliente
  const [orderSummary, setOrderSummary] = useState<{
    orden_id: string;
    estado: string;
    SLA_expiracion: string;
  } | null>(null);

  useEffect(() => {
    fetchProducts();
  }, []);

  const showNotification = (text: string, type: 'success' | 'error') => {
    setNotification({ text, type });
    setTimeout(() => setNotification(null), 5000);
  };

  const fetchProducts = async () => {
    try {
      const res = await fetch('/api/v1/productos?query=');
      if (res.ok) {
        const result = await res.json();
        if (result.success && Array.isArray(result.data)) {
          const mapped = result.data.map((p: any) => ({
            id: p.id,
            codigo_barras: p.codigo_barras || '',
            nombre: p.nombre,
            precio_unitario: p.precio_unitario && typeof p.precio_unitario === 'object' ? p.precio_unitario.value : p.precio_unitario,
            stock_real: p.stock_real && typeof p.stock_real === 'object' ? p.stock_real.value : p.stock_real,
            unidad_medida: p.unidad_medida
          }));
          setProducts(mapped);
          return;
        }
      }
      useSeedProducts();
    } catch {
      useSeedProducts();
    }
  };

  const useSeedProducts = () => {
    const seed: Product[] = [
      { id: 'p-1', codigo_barras: '7750123456789', nombre: 'Cemento Sol 42.5kg', precio_unitario: 28.50, stock_real: 150, unidad_medida: 'UNIDAD' },
      { id: 'p-2', codigo_barras: '7750123456790', nombre: 'Fierro Corrugado 1/2 Aceros Arequipa', precio_unitario: 42.00, stock_real: 80, unidad_medida: 'UNIDAD' },
      { id: 'p-3', codigo_barras: '7750123456791', nombre: 'Arena Fina (M3)', precio_unitario: 65.00, stock_real: 25, unidad_medida: 'M3' },
      { id: 'p-4', codigo_barras: '7750123456792', nombre: 'Pintura Látex Pato Blanco (Balde)', precio_unitario: 48.00, stock_real: 12, unidad_medida: 'UNIDAD' }
    ];
    setProducts(seed);
  };

  const addToCart = (product: Product) => {
    const existing = cart.find(i => i.product.id === product.id);
    if (existing) {
      setCart(cart.map(i => i.product.id === product.id ? { ...i, cantidad: i.cantidad + 1 } : i));
    } else {
      setCart([...cart, { product, cantidad: 1 }]);
    }
    showNotification(`${product.nombre} agregado al pedido.`, 'success');
  };

  const updateCantidad = (productId: string, val: number) => {
    if (val <= 0) {
      setCart(cart.filter(i => i.product.id !== productId));
      return;
    }
    setCart(cart.map(i => i.product.id === productId ? { ...i, cantidad: val } : i));
  };

  const removeFromCart = (productId: string) => {
    setCart(cart.filter(i => i.product.id !== productId));
  };

  const calcularTotal = () => {
    return cart.reduce((acc, item) => acc + (item.product.precio_unitario * item.cantidad), 0);
  };

  const handleSubmitPedido = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) {
      showNotification('Su carrito está vacío. Añada productos del catálogo.', 'error');
      return;
    }
    if (!telefonoContacto.trim()) {
      showNotification('Debe ingresar un teléfono de contacto.', 'error');
      return;
    }
    if (modalidadEntrega === 'DESPACHO_OBRA' && !direccionDespacho.trim()) {
      showNotification('La dirección de obra es obligatoria para despacho a domicilio.', 'error');
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch('/api/v1/ordenes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          telefono_contacto: telefonoContacto,
          modalidad_entrega: modalidadEntrega,
          direccion_despacho: modalidadEntrega === 'DESPACHO_OBRA' ? direccionDespacho : null,
          items: cart.map(i => ({
            producto_id: i.product.id,
            cantidad: i.cantidad
          }))
        })
      });

      const result = await response.json();
      if (response.ok && result.success) {
        setOrderSummary({
          orden_id: result.data.orden_id,
          estado: result.data.estado,
          SLA_expiracion: result.data.SLA_expiracion
        });
        showNotification('Pedido registrado con éxito.', 'success');
        setCart([]);
        setTelefonoContacto('');
        setDireccionDespacho('');
      } else {
        showNotification(result.error || 'Error al procesar el pedido.', 'error');
      }
    } catch {
      showNotification('Fallo de conexión con el servidor.', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  // Filtrar catálogo por término de búsqueda
  const filteredProducts = products.filter(p =>
    p.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (p.codigo_barras && p.codigo_barras.includes(searchTerm))
  );

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      
      {/* NOTIFICACIONES TOAST */}
      {notification && (
        <div className="toast-container">
          <div className="toast" style={{
            backgroundColor: notification.type === 'success' ? 'var(--color-success)' : 'var(--color-danger)'
          }}>
            {notification.text}
          </div>
        </div>
      )}

      {/* HEADER NAVBAR */}
      <nav className="app-navbar">
        <div className="navbar-brand">
          <span className="brand-title">FerreKusi</span>
          <span className="brand-badge">Portal de Clientes</span>
        </div>
        <div className="navbar-info">
          Entrega SLA 48h
        </div>
      </nav>

      {/* PORTAL MAIN AREA */}
      <main className="main-content">
        
        {/* LADO IZQUIERDO: CATÁLOGO Y BUSCADOR */}
        <div className="catalogo-section">
          
          {/* BUSCADOR */}
          <div className="search-container">
            <input 
              type="text" 
              className="search-input"
              placeholder="Buscar materiales en el catálogo (ej: Cemento, Fierro)..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <h2 style={{ fontSize: '18px', fontWeight: '800', marginBottom: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span>Materiales Disponibles</span>
            <span style={{ fontSize: '12px', color: 'var(--color-text-secondary)', fontWeight: 'normal' }}>
              Mostrando {filteredProducts.length} productos
            </span>
          </h2>
          
          {/* GRILLA DE TARJETAS */}
          <div className="product-grid">
            {filteredProducts.map(p => (
              <div key={p.id} className="product-card">
                <div className="product-card-header">
                  <h4 className="product-name">{p.nombre}</h4>
                  <div className="product-meta">
                    <span className="product-unit">Medida: {p.unidad_medida}</span>
                    <span className="product-stock">✓ Stock estimado</span>
                  </div>
                </div>
                
                <div className="product-card-footer">
                  <div>
                    <span className="product-price-label">Precio Unitario</span>
                    <span className="product-price">S/. {p.precio_unitario.toFixed(2)}</span>
                  </div>
                  <button 
                    onClick={() => addToCart(p)}
                    className="btn-add-cart"
                  >
                    Pedir
                  </button>
                </div>
              </div>
            ))}
          </div>

          {filteredProducts.length === 0 && (
            <div style={{
              textAlign: 'center',
              padding: '40px 20px',
              border: '1px dashed var(--color-border)',
              borderRadius: 'var(--radius-md)',
              backgroundColor: 'var(--color-surface)',
              color: 'var(--color-text-secondary)',
              marginTop: '20px'
            }}>
              No se encontraron materiales que coincidan con "{searchTerm}".
            </div>
          )}
        </div>

        {/* LADO DERECHO: CARRITO Y CONFIRMACIÓN */}
        <div className="checkout-section">
          
          {/* RESUMEN DE ÉXITO DE ORDEN */}
          {orderSummary && (
            <div className="success-banner">
              <h3 className="success-title">
                ✓ Pedido Registrado
              </h3>
              <div className="success-details">
                <div>ID Pedido: <strong className="success-code">{orderSummary.orden_id}</strong></div>
                <div>Estado: <span style={{ fontWeight: 'bold' }}>{orderSummary.estado}</span></div>
                <div>Expiración SLA: <strong>{new Date(orderSummary.SLA_expiracion).toLocaleString()}</strong></div>
              </div>
              <p style={{ fontSize: '11px', color: '#047857', lineHeight: '1.4', borderTop: '1px solid #a7f3d0', paddingTop: '8px', marginTop: '4px' }}>
                * Su pedido ha sido registrado en cola. La preparación del material y confirmación del stock final se realizarán en un lapso máximo de 48 horas en tienda.
              </p>
              <button 
                onClick={() => setOrderSummary(null)}
                className="btn-success-dismiss"
              >
                Entendido / Nuevo Pedido
              </button>
            </div>
          )}

          {/* FORMULARIO DE CHECKOUT */}
          <div className="checkout-panel">
            <div className="checkout-header">
              <h3 className="checkout-title">
                Confirmar Solicitud
              </h3>
            </div>
            
            <form onSubmit={handleSubmitPedido} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              
              <div className="form-group">
                <label className="form-label">
                  Teléfono de Contacto
                </label>
                <input 
                  type="tel" 
                  className="form-control"
                  value={telefonoContacto}
                  onChange={(e) => setTelefonoContacto(e.target.value)}
                  placeholder="Ej: +51 987 654 321"
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">
                  Modalidad de Entrega
                </label>
                <select 
                  className="form-control"
                  value={modalidadEntrega}
                  onChange={(e) => setModalidadEntrega(e.target.value as any)}
                >
                  <option value="RECOJO_TIENDA">Recojo en Tienda</option>
                  <option value="DESPACHO_OBRA">Despacho a Obra (Domicilio)</option>
                </select>
              </div>

              {modalidadEntrega === 'DESPACHO_OBRA' && (
                <div className="form-group">
                  <label className="form-label">
                    Dirección de Obra / Despacho
                  </label>
                  <input 
                    type="text" 
                    className="form-control"
                    value={direccionDespacho}
                    onChange={(e) => setDireccionDespacho(e.target.value)}
                    placeholder="Calle, avenida, distrito de entrega..."
                    required={modalidadEntrega === 'DESPACHO_OBRA'}
                  />
                </div>
              )}

              {/* RESUMEN DE ITEMS DEL CARRITO */}
              <div className="cart-items-wrapper">
                <h4 className="cart-items-title">
                  Materiales Solicitados ({cart.length})
                </h4>
                
                {cart.length === 0 ? (
                  <div className="cart-empty">
                    Seleccione productos del catálogo para armar su pedido.
                  </div>
                ) : (
                  <div className="cart-list">
                    {cart.map(item => (
                      <div key={item.product.id} className="cart-row">
                        <span className="cart-row-name" title={item.product.nombre}>
                          {item.product.nombre}
                        </span>
                        
                        <div className="cart-row-controls">
                          <input 
                            type="number" 
                            className="cart-quantity-input"
                            min="1"
                            value={item.cantidad}
                            onChange={(e) => updateCantidad(item.product.id, parseInt(e.target.value) || 0)}
                          />
                          <button 
                            type="button"
                            onClick={() => removeFromCart(item.product.id)}
                            className="btn-remove-item"
                            title="Eliminar"
                          >
                            ✕
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* MICROCOPY PREVENTIVO Y TOTAL */}
              {cart.length > 0 && (
                <>
                  <div className="preventivo-box">
                    <strong>Aviso importante:</strong> La reserva final y la entrega de los materiales están sujetas a la verificación física del inventario en tienda durante la preparación de la orden.
                  </div>

                  <div className="cart-total-box">
                    <span>Estimado Total:</span>
                    <span style={{ color: 'var(--color-accent)', fontSize: '18px' }}>
                      S/. {calcularTotal().toFixed(2)}
                    </span>
                  </div>
                </>
              )}

              <button 
                type="submit"
                disabled={isLoading || cart.length === 0}
                className="btn-submit-order"
                style={{
                  backgroundColor: cart.length > 0 && !isLoading ? 'var(--color-accent)' : '#94a3b8'
                }}
              >
                {isLoading ? 'Registrando Pedido...' : 'Enviar Pedido Web'}
              </button>
            </form>
          </div>

        </div>

      </main>
    </div>
  );
}

export default App;
