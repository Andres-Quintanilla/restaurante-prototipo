export default function OrderPanel({ order, onQuantityChange, onRemoveItem, onBillingChange, onPay }) {
  if (!order) {
    return (
      <section className="card sticky-panel">
        <h2>Orden</h2>
        <div className="empty-state">Selecciona o crea una cuenta para comenzar.</div>
      </section>
    );
  }

  const items = order.OrderItems || [];

  return (
    <section className="card sticky-panel">
      <div className="section-title">
        <div>
          <h2>{order.accountName}</h2>
          <p>Mesa {order.Table?.number || order.TableId}</p>
        </div>
        <span>{order.status}</span>
      </div>

      <div className="order-list">
        {items.length === 0 && <div className="empty-state">Todavía no hay productos.</div>}

        {items.map(item => (
          <div className="order-item" key={item.id}>
            <div>
              <strong>{item.MenuItem?.name}</strong>
              <small>Bs {Number(item.priceSnapshot).toFixed(2)} c/u</small>
            </div>

            <div className="qty-controls">
              <button onClick={() => onQuantityChange(item, item.quantity - 1)} disabled={item.quantity <= 1}>−</button>
              <span>{item.quantity}</span>
              <button onClick={() => onQuantityChange(item, item.quantity + 1)}>+</button>
            </div>

            <button className="danger" onClick={() => onRemoveItem(item)}>Eliminar</button>
          </div>
        ))}
      </div>

      <div className="billing-box">
        <h3>Datos para factura</h3>
        <input
          value={order.nit || ''}
          onChange={event => onBillingChange({ nit: event.target.value })}
          placeholder="NIT / CI"
        />
        <input
          value={order.invoiceName || ''}
          onChange={event => onBillingChange({ invoiceName: event.target.value })}
          placeholder="Nombre o razón social"
        />
      </div>

      <div className="total-box">
        <span>Total</span>
        <strong>Bs {Number(order.total || 0).toFixed(2)}</strong>
      </div>

      <button className="pay-btn" disabled={items.length === 0} onClick={() => onPay(order)}>
        Marcar como pagado
      </button>
    </section>
  );
}
