const API = process.env.API_URL || 'http://localhost:5000/api';

async function request(path, options = {}) {
  const response = await fetch(`${API}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(`${response.status} ${path}: ${JSON.stringify(data)}`);
  }
  return data;
}

async function run() {
  console.log('1) Healthcheck');
  console.log(await request('/health'));

  console.log('2) Obtener mesas');
  const tables = await request('/tables');
  console.log(`Mesas: ${tables.length}`);

  console.log('3) Obtener menú');
  const menu = await request('/menu');
  console.log(`Productos: ${menu.length}`);

  console.log('4) Crear cuenta para Mesa 1');
  const order = await request('/orders', {
    method: 'POST',
    body: JSON.stringify({ tableId: tables[0].id, accountName: 'Andrés' })
  });
  console.log(order);

  console.log('5) Agregar producto');
  const withItem = await request(`/orders/${order.id}/items`, {
    method: 'POST',
    body: JSON.stringify({ menuItemId: menu[0].id, quantity: 2 })
  });
  console.log(`Total: Bs ${withItem.total}`);

  console.log('6) Editar cantidad');
  const item = withItem.OrderItems[0];
  const updated = await request(`/orders/items/${item.id}`, {
    method: 'PATCH',
    body: JSON.stringify({ quantity: 3 })
  });
  console.log(`Nuevo total: Bs ${updated.total}`);

  console.log('7) Guardar NIT');
  const billed = await request(`/orders/${order.id}/billing`, {
    method: 'PATCH',
    body: JSON.stringify({ nit: '1234567', invoiceName: 'Cliente Prueba' })
  });
  console.log({ nit: billed.nit, invoiceName: billed.invoiceName });

  console.log('8) Obtener QR de la mesa');
  const qr = await request(`/tables/${tables[0].id}/qr`);
  console.log(qr.qrUrl);

  console.log('Smoke test OK');
}

run().catch(error => {
  console.error(error.message);
  process.exit(1);
});
