import React, { useState, useEffect } from 'react';
import { ShoppingCart, Send, Package, User, Trash2, Loader2, AlertTriangle, Ship, MapPin, Search, Filter, CreditCard, ChevronDown, ChevronUp, Lock, FileText, Share2, X, Printer } from 'lucide-react';

const formatearFecha = (f) => {
  if (!f) return "Sin fecha";
  try { const d = new Date(f); return isNaN(d.getTime()) ? f : d.toLocaleDateString('es-ES', { day: '2-digit', month: '2-digit', year: 'numeric' }); } 
  catch (e) { return f; }
};

const HistorialVentas = ({ API_URL, onAnulacion, ventas }) => {
  const [loadingId, setLoadingId] = useState(null);
  const [buscar, setBuscar] = useState('');
  const [filtro, setFiltro] = useState('TODOS');

  const manejarAnulacion = async (id) => {
    if (!window.confirm(`¿Anular venta ${id}?`)) return;
    setLoadingId(id);
    try {
      await fetch(API_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ operacion: "ANULACION", idVenta: id }) });
      alert("Procesando..."); setTimeout(() => { onAnulacion(); setLoadingId(null); }, 2000);
    } catch (e) { alert("Error"); setLoadingId(null); }
  };

  const filtradas = ventas.filter(v => (v.nombre.toLowerCase().includes(buscar.toLowerCase()) || v.cliente.toLowerCase().includes(buscar.toLowerCase()) || v.idVenta.toLowerCase().includes(buscar.toLowerCase())) && (filtro === 'TODOS' || v.estado === filtro));

  return (
    <section className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 space-y-3">
      <div className="flex justify-between items-center border-b pb-2 text-gray-400 font-bold text-xs uppercase">
        <div className="flex items-center gap-2"><ShoppingCart size={16} /><span>Movimientos</span></div>
        <span>Total: {filtradas.length}</span>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
        <input className="p-2 bg-gray-50 rounded-xl outline-none border" placeholder="Buscar..." value={buscar} onChange={e => setBuscar(e.target.value)} />
        <select className="p-2 bg-gray-50 rounded-xl font-bold text-gray-600 border" value={filtro} onChange={e => setFiltro(e.target.value)}>
          <option value="TODOS">TODOS</option><option value="ACTIVA">ACTIVAS</option><option value="ANULADA">ANULADAS</option>
        </select>
      </div>
      <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1">
        {filtradas.map((v, i) => (
          <div key={i} className={`flex justify-between items-center p-3 text-xs rounded-xl border-l-4 ${v.estado === 'ACTIVA' ? 'bg-gray-50 border-blue-500' : 'bg-gray-100 border-gray-300 opacity-60'}`}>
            <div>
              <div className="flex items-center gap-1.5 font-bold"><span className="text-[9px] bg-blue-100 text-blue-700 px-1.5 rounded">{v.idVenta}</span><p className="uppercase">{v.nombre}</p></div>
              <p className="text-gray-500">{v.cliente} • {v.cantidad} UN</p>
              <span className="text-[10px] text-blue-500 font-bold">💵 {v.pago}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className={`text-[10px] font-black px-2 py-0.5 rounded ${v.estado === 'ACTIVA' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>{v.estado}</span>
              {v.estado === 'ACTIVA' && <button onClick={() => manejarAnulacion(v.idVenta)} disabled={loadingId === v.idVenta} className="text-red-400 p-1 hover:bg-red-50 rounded-lg">{loadingId === v.idVenta ? <Loader2 size={14} className="animate-spin" /> : <Trash2 size={14} />}</button>}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

const App = () => {
  const [productos, setProductos] = useState([]);
  const [clientes, setClientes] = useState([]); 
  const [vendedor, setVendedor] = useState('');
  const [cliente, setCliente] = useState(''); 
  const [rifCliente, setRifCliente] = useState(''); 
  const [buscarCli, setBuscarCli] = useState(''); 
  const [metodoPago, setMetodoPago] = useState('EFECTIVO');
  const [buscarProd, setBuscarProd] = useState('');
  const [carrito, setCarrito] = useState([]);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [tab, setTab] = useState('ventas');
  const [logistica, setLogistica] = useState([]);
  const [vencimientos, setVencimientos] = useState([]);
  const [ventas, setVentas] = useState([]);
  const [verDetalle, setVerDetalle] = useState(false);
  const [esAdmin, setEsAdmin] = useState(false);
  const [modalSoporte, setModalSoporte] = useState(null);

  // COLOCA AQUÍ TU ENLACE ACTUALIZADO DE APPS SCRIPT /EXEC
  const API_URL = "https://script.google.com/macros/s/AKfycbzNXnLGwHfMQxzH9LbcY5Y3alR8kMEm7owKLNWhzTtw-Dw7no7NCurmdJmo2OZ_3aNc/exec";

  const cargarDatos = () => {
    setFetching(true);
    fetch(API_URL).then(res => res.json()).then(d => {
      setProductos(d.productos || []); setClientes(d.clientes || []); setLogistica(d.logistica || []); setVencimientos(d.vencimientos || []); setVentas(d.ventas || []); setFetching(false);
    }).catch(() => setFetching(false));
  };

  useEffect(() => { cargarDatos(); }, []);

  const filtrarTab = (t) => {
    if (t === 'logistica' && !esAdmin) {
      const p = window.prompt("Clave Admin:");
      if (p === "admin123") { setEsAdmin(true); setTab('logistica'); }
      else if (p !== null) alert("Clave Incorrecta");
    } else { setTab(t); }
  };

  const clisFiltrados = clientes.filter(c => c.nombre.toLowerCase().includes(buscarCli.toLowerCase()) || c.rif.toLowerCase().includes(buscarCli.toLowerCase()));
  const prodsFiltrados = productos.filter(p => p.nombre.toLowerCase().includes(buscarProd.toLowerCase()) || p.id.toString().toLowerCase().includes(buscarProd.toLowerCase()));

  const agregarCarro = (e) => {
    e.preventDefault();
    const id = e.target.producto.value;
    const cant = parseInt(e.target.cantidad.value);
    const p = productos.find(x => String(x.id).trim() === String(id).trim());
    if (p && cant <= (Number(p.stock_actual) || 0)) {
      const ex = carrito.find(i => i.id === p.id);
      setCarrito(ex ? carrito.map(i => i.id === p.id ? { ...i, cantidad: i.cantidad + cant } : i) : [...carrito, { id: p.id, nombre: p.nombre, precio: p.precio, cantidad: cant }]);
      setBuscarProd(''); e.target.reset();
    } else { alert("Stock insuficiente"); }
  };

  const enviarPedido = async () => {
    if (!vendedor || !cliente) return alert("Rellene vendedor y seleccione un cliente con su RIF");
    setLoading(true);
    const payload = { operacion: "VENTA", vendedor, cliente, rif: rifCliente, pago: metodoPago, items: carrito.map(i => ({ id: i.id, nombre: i.nombre, cantidad: i.cantidad, precio: i.precio })) };
    try {
      const r = await fetch(API_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(payload) });
      const resJson = await r.json();
      setModalSoporte({ idVenta: resJson.idVenta || "V-1001", vendedor, cliente, rif: rifCliente, pago: metodoPago, items: [...carrito], total: carrito.reduce((a, c) => a + (c.precio * c.cantidad), 0), fecha: new Date().toLocaleString() });
      setCarrito([]); setCliente(''); setRifCliente(''); setBuscarCli(''); setTimeout(cargarDatos, 1500);
    } catch { alert("Error al enviar"); } finally { setLoading(false); }
  };

  // CORRECCIÓN WHATSAPP: Texto codificado de forma estricta para evitar errores de red en móviles
  const compartiendoWha = () => {
    if (!modalSoporte) return;
    let t = `*📄 GRANOSTECK — COMPROBANTE DE COMPRA*\n*ID Venta:* ${modalSoporte.idVenta}\n*Fecha:* ${modalSoporte.fecha}\n*Cliente:* ${modalSoporte.cliente.toUpperCase()}\n*RIF:* ${modalSoporte.rif}\n*Pago:* ${modalSoporte.pago}\n------------------------------------\n*ITEMS REGISTRADOS:*\n`;
    modalSoporte.items.forEach(i => t += `• ${i.nombre} x${i.cantidad} — $${i.precio * i.cantidad}\n`);
    t += `------------------------------------\n*TOTAL NETO A TRANSCRIPCIÓN:* $${modalSoporte.total}`;
    window.open(`https://whatsapp.com{encodeURIComponent(t)}`, '_blank');
  };

  if (fetching) return <div className="flex h-screen items-center justify-center bg-gray-50"><Loader2 className="animate-spin text-blue-600" size={40} /></div>;

  const total = carrito.reduce((a, c) => a + (c.precio * c.cantidad), 0);
  const stockFisico = productos.reduce((a, c) => a + (Number(c.stock_actual) || 0), 0);

  const criticos = productos.filter(p => Number(p.stock_actual) <= Number(p.stock_minimo));
  const pedido = productos.filter(p => Number(p.stock_actual) > Number(p.stock_minimo) && Number(p.stock_actual) <= Number(p.stock_minimo) * 1.5);
  const sanos = productos.filter(p => Number(p.stock_actual) > Number(p.stock_minimo) * 1.5);

  return (
    <div className="w-full max-w-xl md:max-w-4xl lg:max-w-6xl mx-auto p-4 md:p-6 bg-gray-50 min-h-screen font-sans antialiased text-gray-800">
      <header className="flex justify-between items-center mb-5 pb-3 border-b border-gray-200">
        <div className="flex items-center gap-2"><Package className="text-blue-600" size={28} /><h1 className="text-xl md:text-2xl font-black tracking-tight">Control de Pedidos</h1></div>
        <span className={`text-[10px] font-black px-2.5 py-1 rounded-full border ${esAdmin ? 'bg-purple-50 text-purple-700 border-purple-200' : 'bg-gray-100 text-gray-500'}`}><Lock size={10} className="inline mr-1"/>{esAdmin ? 'ADMIN' : 'VENDEDOR'}</span>
      </header>

      <div className="flex gap-2 mb-5 bg-gray-200/60 p-1 rounded-xl max-w-md text-xs font-bold">
        <button onClick={() => filtrarTab('ventas')} className={`flex-1 py-2 rounded-lg ${tab === 'ventas' ? 'bg-white shadow text-blue-600 font-black' : 'text-gray-500'}`}>VENTAS</button>
        <button onClick={() => filtrarTab('logistica')} className={`flex-1 py-2 rounded-lg flex items-center justify-center gap-1 ${tab === 'logistica' ? 'bg-white shadow text-blue-600 font-black' : 'text-gray-500'}`}>LOGÍSTICA {!esAdmin && <Lock size={10} />}</button>
      </div>

      {tab === 'ventas' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-start">
          <div className="space-y-4">
            <section className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 space-y-3">
              <div className="flex items-center gap-2 text-gray-400 font-bold text-xs uppercase"><User size={16} /><span>Información General</span></div>
              <input className="w-full p-3 bg-gray-50 text-sm font-medium rounded-xl outline-none border" placeholder="Nombre del Vendedor" value={vendedor} onChange={e => setVendedor(e.target.value)} />
              <div className="space-y-1.5 text-xs font-bold text-gray-400 uppercase">
                <label className="ml-1">Buscador Inteligente (Nombre o RIF)</label>
                <div className="flex items-center bg-gray-50 border rounded-xl px-3"><input type="text" className="w-full py-2.5 bg-transparent outline-none font-semibold text-gray-700 lowercase" placeholder="Ingresa RIF o Nombre..." value={buscarCli} onChange={e => setBuscarCli(e.target.value)} /><Search size={14} /></div>
                <select className="w-full p-3 bg-gray-50 text-sm font-black text-blue-600 rounded-xl outline-none border cursor-pointer" value={cliente} onChange={e => {
                  const sel = clientes.find(c => c.nombre === e.target.value);
                  if (sel) { setCliente(sel.nombre); setRifCliente(sel.rif); setBuscarCli(sel.nombre); }
                }}>
                  <option value="" disabled hidden>Selecciona la empresa...</option>
                  {clisFiltrados.map((c, idx) => <option key={idx} value={c.nombre}>{c.rif} — {c.nombre.toUpperCase()}</option>)}
                </select>
                {rifCliente && <div className="mt-1 ml-1 text-[10px] font-black bg-blue-50 text-blue-600 py-1 px-2.5 rounded-lg inline-block">RIF: {rifCliente}</div>}
              </div>
            </section>

            <form onSubmit={agregarCarro} className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 space-y-3 text-xs font-bold text-gray-400 uppercase">
              <div>
                <label className="block mb-1.5 ml-1">Filtro de Producto</label>
                <div className="flex items-center bg-gray-50 border rounded-xl px-3 mb-2"><input type="text" className="w-full py-2 bg-transparent outline-none font-semibold text-gray-700" placeholder="Buscar grano..." value={buscarProd} onChange={e => setBuscarProd(e.target.value)} /><Search size={14} /></div>
                <select name="producto" className="w-full p-3 bg-gray-50 text-sm font-semibold text-gray-700 rounded-xl outline-none border" defaultValue="">
                  <option value="" disabled hidden>Selecciona un grano...</option>
                  {prodsFiltrados.map((p, idx) => {
                    const c = Number(p.stock_actual) <= Number(p.stock_minimo);
                    return <option key={idx} value={p.id} className={c ? "text-red-600 font-bold bg-red-50" : ""}>{p.nombre} — ${p.precio} {c ? '⚠️ BAJO' : '✅'} ({p.stock_actual} UN)</option>;
                  })}
                </select>
              </div>
              <div><label className="block mb-1.5 ml-1">Cantidad</label><input type="number" name="cantidad" min="1" defaultValue="1" className="w-full p-3 bg-gray-50 text-sm font-bold text-gray-800 rounded-xl border outline-none" /></div>
              <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-black py-3 rounded-xl tracking-widest"><ShoppingCart size={14} className="inline mr-1" /> AGREGAR</button>
            </form>

            {carrito.length > 0 && (
              <section className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 space-y-3">
                <div className="flex justify-between items-center text-xs font-bold text-gray-400 uppercase"><span>Resumen</span><span className="text-sm font-black text-blue-600 bg-blue-50 px-2.5 py-0.5 rounded-lg">${total}</span></div>
                <div className="bg-gray-50 p-3 rounded-xl border space-y-1 text-xs"><label className="block text-gray-500 font-bold uppercase mb-1">Método de Pago</label>
                  <select className="w-full p-2 bg-white border rounded-lg font-black text-gray-700 outline-none" value={metodoPago} onChange={e => setMetodoPago(e.target.value)}><option value="EFECTIVO">💵 EFECTIVO</option><option value="TRANSFERENCIA">🏦 TRANSFERENCIA</option><option value="PAGO MOVIL">📱 PAGO MÓVIL</option><option value="DIVISAS">🇺🇸 DIVISAS</option></select>
                </div>
                <div className="divide-y max-h-32 overflow-y-auto text-sm">
                  {carrito.map((item, idx) => (
                    <div key={idx} className="flex justify-between items-center py-2">
                      <span className="font-bold text-gray-700">{item.nombre} <span className="text-gray-400 font-normal">x{item.cantidad}</span></span>
                      <div className="flex items-center gap-2"><span className="font-extrabold text-gray-600">${item.precio * item.cantidad}</span><button type="button" onClick={() => setCarrito(carrito.filter((_, i) => i !== idx))} className="text-red-400 hover:text-red-600"><Trash2 size={14} /></button></div>
                    </div>
                  ))}
                </div>
                <button onClick={enviarPedido} disabled={loading} className="w-full bg-green-600 hover:bg-green-700 text-white font-black py-3 rounded-xl tracking-widest">{loading ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} className="inline mr-1" />} ENVIAR PEDIDO</button>
              </section>
            )}
          </div>
          <HistorialVentas API_URL={API_URL} ventas={ventas} onAnulacion={cargarDatos} />
        </div>
      )}

      {tab === 'logistica' && esAdmin && (
        <div className="space-y-5 animate-in fade-in">
          <section className="bg-slate-950 p-5 rounded-2xl text-white shadow-xl border border-slate-900">
            <div className="grid grid-cols-2 gap-4 text-center border-b border-slate-800 pb-4 mb-3">
              <div><p className="text-3xl font-black">{stockFisico}</p><p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Existencia Física</p></div>
              <div className="border-l border-slate-800"><p className="text-3xl font-black text-blue-400">{logistica.length}</p><p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">En Tránsito</p></div>
            </div>
            <div className="grid grid-cols-3 gap-2 text-[10px] font-black text-center uppercase tracking-wider max-w-md mx-auto">
              <div className="bg-red-950/50 text-red-400 py-2 rounded-xl border border-red-900/40">Críticos: {criticos.length}</div>
              <div className="bg-yellow-950/50 text-yellow-400 py-2 rounded-xl border border-yellow-900/40">Pedido: {pedido.length}</div>
              <div className="bg-green-950/50 text-green-400 py-2 rounded-xl border border-green-900/40">Sanos: {sanos.length}</div>
            </div>
            <div className="mt-3 pt-2 border-t border-slate-900 flex justify-center"><button onClick={() => setVerDetalle(!verDetalle)} className="flex items-center gap-1 text-gray-400 text-[10px] font-black tracking-widest uppercase hover:text-white">{verDetalle ? <>Ocultar Desglose <ChevronUp size={12} /></> : <>Ver Desglose <ChevronDown size={12} /></>}</button></div>
            {verDetalle && (
              <div className="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs bg-slate-900/60 p-3 rounded-xl border border-slate-800 font-bold text-slate-300">
                <div><p className="text-[9px] font-black text-red-400 border-b border-red-900/40 pb-1 uppercase mb-1">⚠️ Críticos</p>{criticos.map((p, i) => <div key={i} className="flex justify-between bg-slate-950/30 p-1 rounded mb-1"><span>{p.nombre}</span><span className="text-red-400">{p.stock_actual} un</span></div>)}</div>
                <div><p className="text-[9px] font-black text-yellow-400 border-b border-yellow-900/40 pb-1 uppercase mb-1">⏳ En Pedido</p>{pedido.map((p, i) => <div key={i} className="flex justify-between bg-slate-950/30 p-1 rounded mb-1"><span>{p.nombre}</span><span className="text-yellow-400">{p.stock_actual} un</span></div>)}</div>
                <div><p className="text-[9px] font-black text-green-400 border-b border-green-900/40 pb-1 uppercase mb-1">✅ Sanos</p>{sanos.map((p, i) => <div key={i} className="flex justify-between bg-slate-950/30 p-1 rounded mb-1"><span>{p.nombre}</span><span className="text-green-400">{p.stock_actual} un</span></div>)}</div>
              </div>
            )}
          </section>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-start">
            <section className="space-y-2">
              <div className="flex items-center gap-2 text-gray-400 font-bold text-xs uppercase"><Ship size={16} /><span>Logística y Arribos</span></div>
              <div className="space-y-2 max-h-[400px] overflow-y-auto pr-1">
                {logistica.map((item, idx) => (
                  <div key={idx} className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 space-y-3 text-xs">
                    <div className="flex justify-between items-start"><span className="font-black bg-blue-50 text-blue-600 px-2.5 py-1 rounded-md tracking-wider uppercase">{item.id || `LOG-${idx+1}`}</span><p className="font-black text-gray-600 uppercase bg-gray-50 px-2 py-0.5 rounded">ETA: {item.producto || 'N/A'}</p></div>
                    <div className="grid grid-cols-2 font-bold text-gray-400"><div>Origen: <span className="text-gray-700 font-black">{item.origen}</span></div><div className="text-right flex items-center justify-end gap-0.5"><MapPin size={10} className="text-blue-500" />Venezuela</div></div>
                    <div className="w-full bg-gray-100 h-2 rounded-full overflow-hidden"><div className="bg-blue-500 h-full" style={{ width: item.progreso || '50%' }}></div></div>
                  </div>
                ))}
              </div>
            </section>

            <section className="space-y-2">
              <div className="flex items-center gap-2 text-gray-400 font-bold text-xs uppercase"><AlertTriangle size={16} /><span>Control de Vencimientos</span></div>
              <div className="space-y-2 max-h-[400px] overflow-y-auto pr-1">
                {vencimientos.map((item, idx) => (
                  <div key={idx} className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 border-l-4 border-orange-500 flex justify-between items-center text-xs">
                    <div><p className="font-black text-gray-800 uppercase">{item.producto}</p><p className="text-[10px] text-gray-400 font-bold">Lote: {idx + 1}</p></div>
                    <p className="font-black text-red-600 bg-red-50 border border-red-100 px-2 py-1 rounded-xl">{formatearFecha(item.fecha_vencimiento || item.fecha)}</p>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>
      )}

      {modalSoporte && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-md w-full p-5 shadow-2xl border space-y-3 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center border-b pb-2 text-green-600 font-black text-sm uppercase">
              <div className="flex items-center gap-1.5"><FileText size={18} /><span>Pedido Registrado</span></div>
              <button onClick={() => setModalSoporte(null)} className="text-gray-400"><X size={16} /></button>
            </div>
            <div className="bg-gray-50 p-4 rounded-xl border font-mono text-[11px] space-y-1.5 text-gray-600">
              <div className="text-center font-bold text-gray-800 mb-1">*** RESUMEN DE SOPORTE ***</div>
              <p><span className="font-bold">ID VENTA:</span> {modalSoporte.idVenta}</p>
              <p><span className="font-bold">FECHA:</span> {modalSoporte.fecha}</p>
              <p><span className="font-bold">CLIENTE:</span> {modalSoporte.cliente.toUpperCase()}</p>
              <p><span className="font-bold">RIF EMISIÓN:</span> {modalSoporte.rif}</p>
              <p><span className="font-bold">PAGO:</span> {modalSoporte.pago}</p>
              <p>------------------------------------</p>
              <div className="font-bold text-gray-800 uppercase">ITEMS:</div>
              {modalSoporte.items.map((item, i) => (<div key={i} className="flex justify-between pl-1"><span>• {item.nombre.substring(0, 15)} x{item.cantidad}</span><span className="font-bold">${item.precio * item.cantidad}</span></div>))}
              <p>------------------------------------</p>
              <div className="flex justify-between font-black text-gray-900 bg-white p-2 rounded-lg border"><span>TOTAL A CARGAR:</span><span>${modalSoporte.total}</span></div>
            </div>
            <div className="grid grid-cols-1 gap-1.5 pt-1 text-xs font-bold">
              <button onClick={compartiendoWha} className="w-full bg-green-600 text-white p-2.5 rounded-xl flex items-center justify-center gap-1.5"><Share2 size={14} /> COMPARTIR POR WHATSAPP</button>
              <button onClick={() => window.print()} className="w-full bg-gray-800 text-white p-2.5 rounded-xl flex items-center justify-center gap-1.5"><Printer size={14} /> IMPRIMIR / PDF</button>
              <button onClick={() => setModalSoporte(null)} className="w-full bg-gray-100 p-2.5 rounded-xl text-gray-500 text-center">CERRAR</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;


