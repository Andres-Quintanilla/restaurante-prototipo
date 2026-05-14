function orderToJSONWithTotals(order) {
  const plain = order.toJSON ? order.toJSON() : order;
  const items = plain.OrderItems || [];
  const subtotal = items.reduce((sum, item) => {
    return sum + Number(item.priceSnapshot) * Number(item.quantity);
  }, 0);

  return {
    ...plain,
    subtotal: Number(subtotal.toFixed(2)),
    total: Number(subtotal.toFixed(2))
  };
}

function ordersWithTotals(orders) {
  return orders.map(orderToJSONWithTotals);
}

module.exports = { orderToJSONWithTotals, ordersWithTotals };
