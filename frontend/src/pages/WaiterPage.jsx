import { useEffect, useMemo, useState } from 'react';
import api from '../api/client';
import Header from '../components/Header.jsx';
import TableSelector from '../components/TableSelector.jsx';
import MenuGrid from '../components/MenuGrid.jsx';
import OrderPanel from '../components/OrderPanel.jsx';

export default function WaiterPage() {
  const [tables, setTables] = useState([]);
  const [menu, setMenu] = useState([]);
  const [selectedTable, setSelectedTable] = useState(null);
  const [orders, setOrders] = useState([]);
  const [selectedOrderId, setSelectedOrderId] = useState(null);
  const [accountName, setAccountName] = useState('');
  const [qr, setQr] = useState(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  const selectedOrder = useMemo(() => {
    return orders.find(order => order.id === selectedOrderId) || null;
  }, [orders, selectedOrderId]);

  async function loadInitialData() {
    setLoading(true);
    const [tablesResponse, menuResponse] = await Promise.all([
      api.get('/tables'),
      api.get('/menu')
    ]);
    setTables(tablesResponse.data);
    setMenu(menuResponse.data);
    setLoading(false);
  }

  async function loadOrders(tableId) {
    const response = await api.get(`/orders/table/${tableId}`);
    setOrders(response.data);
    setSelectedOrderId(current => {
      if (response.data.some(order => order.id === current)) return current;
      return response.data[0]?.id || null;
    });
  }

  async function handleSelectTable(table) {
    setSelectedTable(table);
    setAccountName('');
    const [ordersResponse, qrResponse] = await Promise.all([
      api.get(`/orders/table/${table.id}`),
      api.get(`/tables/${table.id}/qr`)
    ]);
    setOrders(ordersResponse.data);
    setSelectedOrderId(ordersResponse.data[0]?.id || null);
    setQr(qrResponse.data);
  }

  async function createOrder() {
    if (!selectedTable) return setMessage('Primero selecciona una mesa.');
    const response = await api.post('/orders', {
      tableId: selectedTable.id,
      accountName: accountName.trim() || 'Cuenta principal'
    });
    setOrders(current => [...current, response.data]);
    setSelectedOrderId(response.data.id);
    setAccountName('');
    setMessage('Cuenta creada correctamente.');
    await loadInitialData();
  }

  async function addItem(item) {
    if (!selectedOrder) return;
    const response = await api.post(`/orders/${selectedOrder.id}/items`, {
      menuItemId: item.id,
      quantity: 1
    });
    setOrders(current => current.map(order => order.id === response.data.id ? response.data : order));
  }

  async function changeQuantity(item, quantity) {
    if (quantity < 1) return;
    const response = await api.patch(`/orders/items/${item.id}`, { quantity });
    setOrders(current => current.map(order => order.id === response.data.id ? response.data : order));
  }

  async function removeItem(item) {
    const response = await api.delete(`/orders/items/${item.id}`);
    setOrders(current => current.map(order => order.id === response.data.id ? response.data : order));
  }

  async function saveBilling(partial) {
    if (!selectedOrder) return;
    const response = await api.patch(`/orders/${selectedOrder.id}/billing`, {
      nit: partial.nit ?? selectedOrder.nit,
      invoiceName: partial.invoiceName ?? selectedOrder.invoiceName
    });
    setOrders(current => current.map(order => order.id === response.data.id ? response.data : order));
  }

  async function payOrder(order) {
    const response = await api.patch(`/orders/${order.id}/pay`);
    setMessage(`Cuenta ${response.data.accountName} marcada como pagada.`);
    if (selectedTable) await loadOrders(selectedTable.id);
    await loadInitialData();
  }

  useEffect(() => {
    loadInitialData().catch(error => {
      setMessage(error.response?.data?.message || 'No se pudo cargar la aplicación.');
      setLoading(false);
    });
  }, []);

  if (loading) return <div className="loading">Cargando prototipo...</div>;

  return (
    <>
      <Header subtitle="Panel del mesero: elige mesa, separa cuentas, agrega productos, elimina errores y muestra QR al cliente." />

      <main className="layout">
        <div className="left-column">
          {message && <div className="notice">{message}</div>}

          <TableSelector
            tables={tables}
            selectedTableId={selectedTable?.id}
            onSelect={handleSelectTable}
          />

          {selectedTable && (
            <section className="card">
              <div className="section-title">
                <h2>2. Cuentas de {selectedTable.name}</h2>
                <span>{orders.length} abiertas</span>
              </div>

              <div className="account-row">
                <input
                  value={accountName}
                  onChange={event => setAccountName(event.target.value)}
                  placeholder="Nombre de la cuenta: Ana, Juan, Familia, etc."
                />
                <button onClick={createOrder}>Crear cuenta</button>
              </div>

              <div className="tabs">
                {orders.map(order => (
                  <button
                    key={order.id}
                    className={selectedOrderId === order.id ? 'active' : ''}
                    onClick={() => setSelectedOrderId(order.id)}
                  >
                    {order.accountName} · Bs {Number(order.total || 0).toFixed(2)}
                  </button>
                ))}
              </div>

              {qr && (
                <div className="qr-box">
                  <img src={qr.qrDataUrl} alt={`QR ${selectedTable.name}`} />
                  <div>
                    <strong>QR para clientes</strong>
                    <p>Al escanearlo ven su cuenta en tiempo real y el catálogo.</p>
                    <a href={qr.qrUrl} target="_blank" rel="noreferrer">Abrir vista cliente</a>
                  </div>
                </div>
              )}
            </section>
          )}

          <MenuGrid menu={menu} disabled={!selectedOrder} onAdd={addItem} />
        </div>

        <aside className="right-column">
          <OrderPanel
            order={selectedOrder}
            onQuantityChange={changeQuantity}
            onRemoveItem={removeItem}
            onBillingChange={saveBilling}
            onPay={payOrder}
          />
        </aside>
      </main>
    </>
  );
}
