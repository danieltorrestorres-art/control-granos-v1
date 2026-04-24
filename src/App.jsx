import React, { useState, useEffect } from 'react';
import { ShoppingCart, Send, Package, User, Trash2, Loader2, AlertTriangle, Ship, MapPin } from 'lucide-react';

// --- COMPONENTE: HISTORIAL DE VENTAS ---
const HistorialVentas = ({ API_URL, onAnulacion, ventas }) => {
  const [loadingId, setLoadingId] = useState(null);

  const manejarAnulacion = async (idVenta) => {
    if (!window.confirm(`¿Anular venta ${idVenta}? El stock se devolverá al inventario.`)) return;
    setLoadingId(idVenta);
    try {
      await fetch(API_URL, { 
        method: 'POST', 
        mode: 'no-cors',
        headers: { 'Content-Type': 'text/plain' },
        body: JSON.stringify({ operacion: "ANULACION", idVenta }) 
      });
      alert("Procesando anulación en el servidor...");
      setTimeout(() => {
        onAnulacion(); 
        setLoadingId(null);
      }, 2500);
    } catch (error) {
      alert("Error al intentar conectar con el servidor.");
      setLoadingId(null);
    }
  };

  return (
    <section className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 mt-6 overflow-hidden">
      <div className="flex items-center gap-2 mb-4 text-gray-400">
        <ShoppingCart size={16} /><span className="font-bold text-[10px] uppercase tracking-widest">Últimos Movimientos</span>
      </div>
      <div className="space-y-3">
        {ventas.length > 0 ? ventas.map((v, i) => (
          <div key={i} className={`flex justify-between items-center p-3 rounded-lg border-l-4 ${v.estado === 'ACTIVA' ? 'bg-gray-50 border-blue-500' : 'bg-gray-100 border-gray-300 opacity-60'}`}>
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <span className="text-[8px] font-black bg-blue-100 text-blue-700 px-1.5 py-0.5 rounded uppercase">{v.idVenta}</span>
                <p className="font-black text-xs text-gray-800 uppercase">{v.nombre}</p>
              </div>
              <p className="text-[10px] text-gray-400 font-bold">{v.cliente} • {v.cantidad} UN</p>
            </div>
            <div className="flex items-center gap-3">
              <span className={`text-[9px] font-black px-2 py-1 rounded ${v.estado === 'ACTIVA' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                {v.estado}
              </span>
              {v.estado === 'ACTIVA' && (
                <button 
                  onClick={() => manejarAnulacion(v.idVenta)} 
                  disabled={loadingId === v.idVenta} 
                  className="text-red-400 hover:text-red-600 transition-colors disabled:opacity-30"
                >
                  {loadingId === v.idVenta ? <Loader2 size={16} className="animate-spin" /> : <Trash2 size={16} />}
                </button>
              )}
            </div>
          </div>
        )) : (
          <p className="text-[10px] text-center text-gray-400 py-2 italic font-bold">No hay movimientos registrados</p>
        )}
      </div>
    </section>
  );
};

const App = () => {
  const [productos, setProductos] = useState([]);
  const [vendedor, setVendedor] = useState('');
  const [cliente, setCliente] = useState('');
  const [carrito, setCarrito] = useState([]);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [tab, setTab] = useState('ventas');
  const [logistica, setLogistica] = useState([]);
  const [vencimientos, setVencimientos] = useState([]);
  const [ventas, setVentas] = useState([]);

  const API_URL = "https://script.google.com/macros/s/AKfycbzjnB5viOrtSJYDsWbJfethk6Dy3iMWiHlIw-qyOgI4l8-FCagpZrWjL3P-rJHQ5l7Q/exec";

  const cargarDatos = () => {
    setFetching(true);
    fetch(API_URL)
      .then(res => res.json())
      .then(data => {
        setProductos(data.productos || []);      
        setLogistica(data.logistica || []);  
        setVencimientos(data.vencimientos || []); 
        setVentas(data.ventas || []);
        setFetching(false);
      })
      .catch(err => {
        console.error("Error cargando datos:", err);
        setFetching(false);
      });
  };

  useEffect(() => {
    cargarDatos();
  }, []);

  const agregarAlCarrito = (e) => {
    e.preventDefault();
    const idProd = e.target.producto.value;
    const cant = parseInt(e.target.cantidad.value);
    const prod = productos.find(p => String(p.id).trim() === String(idProd).trim());

    if (prod && cant <= (Number(prod.stock_actual) || 0)) {
      const existe = carrito.find(item => item.id === prod.id);
      if (existe) {
        setCarrito(carrito.map(item => item.id === prod.id ? { ...item, cantidad: item.cantidad + cant } : item));
      } else {
        setCarrito([...carrito, { id: prod.id, nombre: prod.nombre, precio: prod.precio, cantidad: cant }]);
      }
      e.target.reset();
    } else {
      alert(`¡Stock insuficiente! Solo quedan ${prod?.stock_actual || 0} unidades.`);
    }
  };

  const enviarPedido = async () => {
    if (!vendedor || !cliente) {
      alert("Por favor rellena el nombre del vendedor y del cliente.");
      return;
    }
    setLoading(true);
    const payload = {
      operacion: "VENTA",
      vendedor, 
      cliente, 
      items: carrito.map(item => ({ id: item.id, nombre: item.nombre, cantidad: item.cantidad, precio: item.precio }))
    };
    try {
      await fetch(API_URL, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify(payload) });
      alert("Pedido enviado. Actualizando inventario...");
      setCarrito([]);
      setCliente('');
      setTimeout(cargarDatos, 2500); 
    } catch (error) {
      alert("Error al enviar el pedido.");
    } finally {
      setLoading(false);
    }
  };

  const eliminarDelCarrito = (index) => {
    const nuevoCarrito = [...carrito];
    nuevoCarrito.splice(index, 1);
    setCarrito(nuevoCarrito);
  };

  if (fetching) return (
    <div className="flex h-screen items-center justify-center bg-gray-50">
      <Loader2 className="animate-spin text-blue-600" size={48} />
    </div>
  );

  const totalVenta = carrito.reduce((acc, item) => acc + (item.precio * item.cantidad), 0);

  return (
    <div className="max-w-md mx-auto p-4 bg-gray-50 min-h-screen font-sans">
      <header className="flex items-center gap-2 mb-6">
        <Package className="text-blue-600" size={32} />
        <h1 className="text-2xl font-bold text-gray-800 tracking-tight">Control de Pedidos</h1>
      </header>

      <div className="flex gap-2 mb-6 bg-gray-200/50 p-1 rounded-xl shadow-inner">
        <button onClick={() => setTab('ventas')} className={`flex-1 py-2 rounded-lg font-black text-[10px] transition-all ${tab === 'ventas' ? 'bg-white shadow-md text-blue-600 scale-105' : 'text-gray-400'}`}>REGISTRO DE VENTA</button>
        <button onClick={() => setTab('logistica')} className={`flex-1 py-2 rounded-lg font-black text-[10px] transition-all ${tab === 'logistica' ? 'bg-white shadow-md text-blue-600 scale-105' : 'text-gray-400'}`}>LOGÍSTICA E INVENTARIO</button>
      </div>

      {tab === 'ventas' && (
        <div className="space-y-4 animate-in fade-in duration-500">
          <section className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
            <div className="flex items-center gap-2 mb-3 text-gray-400">
              <User size={16} /><span className="font-bold text-[10px] uppercase tracking-widest">Información General</span>
            </div>
            <input className="w-full mb-3 p-3 bg-gray-50 border-none rounded-lg outline-none" placeholder="Nombre del Vendedor" value={vendedor} onChange={(e) => setVendedor(e.target.value)} />
            <input className="w-full p-3 bg-gray-50 border-none rounded-lg outline-none" placeholder="Nombre del Cliente" value={cliente} onChange={(e) => setCliente(e.target.value)} />
          </section>

          <form onSubmit={agregarAlCarrito} className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
            <label className="block text-[10px] font-bold text-gray-400 uppercase mb-2 ml-1">Seleccionar Producto</label>
            <select name="producto" className="w-full mb-3 p-3 bg-gray-50 border-none rounded-lg outline-none font-medium text-gray-700">
              {productos.filter(p => p && p.nombre).map(p => (
                <option key={p.id} value={p.id}>
                  {p.nombre} - ${p.precio} | {p.estado} (Disp: {p.stock_actual})
                </option>
              ))}
            </select>
            <label className="block text-[10px] font-bold text-gray-400 uppercase mb-2 ml-1">Cantidad</label>
            <input name="cantidad" type="number" defaultValue="1" min="1" className="w-full mb-4 p-3 bg-gray-50 border-none rounded-lg outline-none font-bold text-xl" required />
            <button type="submit" className="w-full bg-blue-600 text-white p-4 rounded-xl font-black flex justify-center items-center gap-2 shadow-lg uppercase tracking-widest text-xs">
              <ShoppingCart size={18} /> Agregar al Carrito
            </button>
          </form>

          {carrito.length > 0 && (
            <div className="bg-white p-4 rounded-xl shadow-xl border border-blue-100">
              <h2 className="font-black text-gray-800 mb-4 border-b pb-2 text-[10px] uppercase tracking-[2px]">Resumen del Pedido</h2>
              {carrito.map((item, index) => (
                <div key={index} className="flex justify-between items-center py-3 border-b border-gray-50 last:border-0">
                  <div>
                    <p className="font-bold text-gray-800 text-sm">{item.nombre}</p>
                    <p className="text-[10px] text-gray-400 font-bold">{item.cantidad} UN x ${item.precio}</p>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="font-black text-blue-600 text-sm">${(item.precio * item.cantidad).toFixed(2)}</span>
                    <button onClick={() => eliminarDelCarrito(index)} className="text-red-300 hover:text-red-500"><Trash2 size={18} /></button>
                  </div>
                </div>
              ))}
              <div className="mt-4 pt-4 border-t-2 border-dashed border-gray-100 text-center">
                <p className="text-3xl font-black text-gray-900 mb-5 tracking-tighter">${totalVenta.toFixed(2)}</p>
                <button onClick={enviarPedido} disabled={loading} className="w-full bg-green-600 text-white p-4 rounded-2xl font-black uppercase tracking-[3px] flex justify-center items-center gap-3">
                  {loading ? <Loader2 className="animate-spin" /> : <><Send size={22} /> Confirmar Pedido</>}
                </button>
              </div>
            </div>
          )}

          <HistorialVentas API_URL={API_URL} ventas={ventas} onAnulacion={cargarDatos} />
        </div>
      )}

      {tab === 'logistica' && (
        <div className="space-y-6 pb-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <section className="bg-gray-900 p-6 rounded-3xl text-white shadow-xl border border-gray-800">
            <div className="grid grid-cols-2 gap-4 text-center border-b border-gray-800 pb-4 mb-4">
              <div className="border-r border-gray-800">
                <p className="text-3xl font-black">{productos.reduce((acc, p) => acc + Number(p.stock_actual || 0), 0).toLocaleString()}</p>
                <p className="text-[9px] font-bold text-gray-500 uppercase tracking-widest">Existencia Física</p>
              </div>
              <div>
                <p className="text-3xl font-black text-blue-400">{logistica.length}</p>
                <p className="text-[9px] font-bold text-gray-500 uppercase tracking-widest">En Tránsito</p>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-2 text-[8px] font-bold uppercase tracking-tighter text-center">
              <div className="text-red-500 border border-red-500/20 rounded p-2 bg-red-500/5">
                Críticos: {productos.filter(p => p.estado && p.estado.includes("🔴")).length}
              </div>
              <div className="text-yellow-500 border border-yellow-500/20 rounded p-2 bg-yellow-500/5">
                Riesgo: {productos.filter(p => p.estado && p.estado.includes("🟡")).length}
              </div>
              <div className="text-green-500 border border-green-500/20 rounded p-2 bg-green-500/5">
                Sanos: {productos.filter(p => p.estado && p.estado.includes("🟢")).length}
              </div>
            </div>
          </section>

          <section className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
            <div className="flex items-center gap-2 mb-4 text-gray-400">
              <Ship size={16} /><span className="font-bold text-[10px] uppercase tracking-widest">Logística y Arribos</span>
            </div>
            <div className="space-y-4">
              {logistica.length > 0 ? logistica.map((item, idx) => (
                <div key={idx} className="p-4 bg-gray-50 rounded-xl border border-gray-100 shadow-sm relative overflow-hidden">
                  <div className="flex justify-between items-start mb-2">
                    <span className="text-[10px] font-black text-blue-600 bg-blue-100 px-2 py-0.5 rounded uppercase tracking-tighter">
                      {item.id}
                    </span>
                    <span className="text-[10px] font-bold text-gray-400 flex items-center gap-1">
                       ETA: {item.eta}
                    </span>
                  </div>
                  
                  <p className="text-sm font-black text-gray-800 uppercase mb-1">{item.carga}</p>
                  
                  <div className="flex justify-between items-center mb-3">
                    <p className="text-[10px] text-gray-500">Origen: <span className="font-bold text-gray-700">{item.origen}</span></p>
                    <div className="flex items-center gap-1 text-[10px] text-blue-500 font-bold uppercase">
                      <MapPin size={10} /> Venezuela
                    </div>
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between items-center">
                      <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest">Tránsito</span>
                      <span className="text-[10px] font-black text-blue-600">{String(item.progreso).replace('%', '')}%</span>
                    </div>
                    <div className="w-full bg-gray-200 h-2 rounded-full overflow-hidden border border-gray-100">
                      <div 
                        className="bg-gradient-to-r from-blue-400 to-blue-600 h-full transition-all duration-1000 ease-out" 
                        style={{ width: `${String(item.progreso).replace('%', '')}%` }}
                      ></div>
                    </div>
                  </div>
                </div>
              )) : (
                <p className="text-[10px] text-center text-gray-400 py-4 italic font-bold">No hay cargas registradas en tránsito</p>
              )}
            </div>
          </section>

          <section className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
            <div className="flex items-center gap-2 mb-4 text-gray-400">
              <AlertTriangle size={16} className="text-orange-400" /><span className="font-bold text-[10px] uppercase tracking-widest">Control de Vencimientos</span>
            </div>
            <div className="grid grid-cols-1 gap-2">
              {vencimientos.length > 0 ? vencimientos.map((v, idx) => (
                <div key={idx} className="flex justify-between items-center p-3 border-l-4 border-orange-400 bg-orange-50/30 rounded-r-lg">
                  <div>
                    <p className="text-xs font-black text-gray-800 uppercase">{v.producto}</p>
                    <p className="text-[9px] text-gray-500 font-bold">Lote: {v.id}</p>
                  </div>
                  <span className="text-[10px] font-black text-orange-600 bg-white px-2 py-1 rounded shadow-sm">
                    {v.fecha}
                  </span>
                </div>
              )) : (
                <p className="text-[10px] text-center text-gray-400 py-4 italic font-bold">No hay alertas de vencimiento próximas</p>
              )}
            </div>
          </section>
        </div>
      )}
    </div>
  );
};

export default App;