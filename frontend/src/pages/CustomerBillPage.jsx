import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../api/client';
import Header from '../components/Header.jsx';

function groupByCategory(items) {
  return items.reduce((groups, item) => {
    groups[item.category] = groups[item.category] || [];
    groups[item.category].push(item);
    return groups;
  }, {});
}

export default function CustomerBillPage() {
  const { token } = useParams();
  const [table, setTable] = useState(null);
  const [orders, setOrders] = useState([]);
  const [menu, setMenu] = useState([]);
  const [message, setMessage] = useState('');

  async function loadData() {
    const [tableResponse, menuResponse] = await Promise.all([
      api.get(`/tables/token/${token}`),
      api.get('/menu')
    ]);
    setTable(tableResponse.data.table);
    setOrders(tableResponse.data.orders);
    setMenu(menuResponse.data);
  }

  async function updateBilling(order, partial) {
    const response = await api.patch(`/orders/${order.id}/billing`, {
      nit: partial.nit ?? order.nit,
      invoiceName: partial.invoiceName ?? order.invoiceName
    });
    setOrders(current => current.map(item => item.id === response.data.id ? response.data : item));
    setMessage('Datos de factura guardados.');
  }

  useEffect(() => {
    loadData().catch(() => setMessage('No se pudo cargar la cuenta.'));
    const interval = setInterval(() => {
      loadData().catch(() => {});
    }, 5000);
    return () => clearInterval(interval);
  }, [token]);

  const grouped = groupByCategory(menu);
  const grandTotal = orders.reduce((sum, order) => sum + Number(order.total || 0), 0);

  return (
    <>
      <Header subtitle="Vista cliente: cuenta en tiempo real, separación por persona y catálogo del restaurante." />

      <main className="customer-layout">
        {message && <div className="notice">{message}</div>}

        <section className="card hero-bill">
          <p className="eyebrow">{table ? table.name : 'Mesa'}</p>
          <h2>Total actual: Bs {grandTotal.toFixed(2)}</h2>
          <p>Esta pantalla se actualiza automáticamente cada 5 segundos.</p>
        </section>

        <section className="bill-grid">
          {orders.length === 0 && (
            <div className="card empty-state">Todavía no hay cuentas abiertas para esta mesa.</div>
          )}

          {orders.map(order => (
            <article className="card bill-card" key={order.id}>
              <div className="section-title">
                <h2>{order.accountName}</h2>
                <strong>Bs {Number(order.total || 0).toFixed(2)}</strong>
              </div>

              <div className="order-list">
                {(order.OrderItems || []).map(item => (
                  <div className="customer-item" key={item.id}>
                    <span>{item.quantity}× {item.MenuItem?.name}</span>
                    <strong>Bs {(Number(item.priceSnapshot) * item.quantity).toFixed(2)}</strong>
                  </div>
                ))}
              </div>

              <div className="billing-box">
                <h3>NIT para factura</h3>
                <input
                  defaultValue={order.nit || ''}
                  onBlur={event => updateBilling(order, { nit: event.target.value })}
                  placeholder="NIT / CI"
                />
                <input
                  defaultValue={order.invoiceName || ''}
                  onBlur={event => updateBilling(order, { invoiceName: event.target.value })}
                  placeholder="Nombre o razón social"
                />
              </div>
            </article>
          ))}
        </section>

        <section className="card">
          <div className="section-title">
            <h2>Catálogo del restaurante</h2>
            <span>{menu.length} productos</span>
          </div>

          {Object.entries(grouped).map(([category, items]) => (
            <div key={category} className="category-block">
              <h3>{category}</h3>
              <div className="menu-grid compact">
                {items.map(item => (
                  <article className="menu-item" key={item.id}>
                    <img src={item.imageUrl} alt={item.name} />
                    <div className="menu-body">
                      <h4>{item.name}</h4>
                      <p>{item.description}</p>
                      <strong>Bs {Number(item.price).toFixed(2)}</strong>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          ))}
        </section>
      </main>
    </>
  );
}
