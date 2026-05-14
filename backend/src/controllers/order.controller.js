const { Table, MenuItem, Order, OrderItem } = require('../models');
const { orderToJSONWithTotals, ordersWithTotals } = require('../utils/orderTotals');

const orderInclude = [{ model: OrderItem, include: [MenuItem] }, Table];

async function listOrdersByTable(req, res, next) {
  try {
    const { tableId } = req.params;
    const status = req.query.status || 'OPEN';

    const orders = await Order.findAll({
      where: { TableId: tableId, status },
      include: [{ model: OrderItem, include: [MenuItem] }],
      order: [['createdAt', 'ASC']]
    });

    res.json(ordersWithTotals(orders));
  } catch (error) {
    next(error);
  }
}

async function getOrder(req, res, next) {
  try {
    const order = await Order.findByPk(req.params.id, { include: orderInclude });
    if (!order) return res.status(404).json({ message: 'Orden no encontrada.' });

    res.json(orderToJSONWithTotals(order));
  } catch (error) {
    next(error);
  }
}

async function createOrder(req, res, next) {
  try {
    const { tableId, accountName } = req.body;
    if (!tableId) return res.status(400).json({ message: 'Debes seleccionar una mesa.' });

    const table = await Table.findByPk(tableId);
    if (!table) return res.status(404).json({ message: 'Mesa no encontrada.' });

    const order = await Order.create({
      TableId: table.id,
      accountName: accountName || 'Cuenta principal'
    });

    await table.update({ status: 'OCCUPIED' });

    const created = await Order.findByPk(order.id, { include: orderInclude });
    res.status(201).json(orderToJSONWithTotals(created));
  } catch (error) {
    next(error);
  }
}

async function addItem(req, res, next) {
  try {
    const { id } = req.params;
    const { menuItemId, quantity = 1, notes } = req.body;

    const order = await Order.findByPk(id);
    if (!order || order.status !== 'OPEN') {
      return res.status(404).json({ message: 'Orden abierta no encontrada.' });
    }

    const menuItem = await MenuItem.findByPk(menuItemId);
    if (!menuItem || !menuItem.isAvailable) {
      return res.status(404).json({ message: 'Producto no disponible.' });
    }

    const qty = Math.max(1, Number(quantity));

    const existing = await OrderItem.findOne({
      where: { OrderId: order.id, MenuItemId: menuItem.id, notes: notes || null }
    });

    if (existing) {
      await existing.update({ quantity: existing.quantity + qty });
    } else {
      await OrderItem.create({
        OrderId: order.id,
        MenuItemId: menuItem.id,
        quantity: qty,
        priceSnapshot: menuItem.price,
        notes: notes || null
      });
    }

    const updated = await Order.findByPk(order.id, { include: orderInclude });
    res.status(201).json(orderToJSONWithTotals(updated));
  } catch (error) {
    next(error);
  }
}

async function updateItem(req, res, next) {
  try {
    const { itemId } = req.params;
    const { quantity } = req.body;
    const item = await OrderItem.findByPk(itemId, { include: [Order] });

    if (!item || item.Order.status !== 'OPEN') {
      return res.status(404).json({ message: 'Item no encontrado en una orden abierta.' });
    }

    const qty = Number(quantity);
    if (!Number.isInteger(qty) || qty < 1) {
      return res.status(400).json({ message: 'La cantidad debe ser mayor o igual a 1.' });
    }

    await item.update({ quantity: qty });
    const updated = await Order.findByPk(item.OrderId, { include: orderInclude });
    res.json(orderToJSONWithTotals(updated));
  } catch (error) {
    next(error);
  }
}

async function removeItem(req, res, next) {
  try {
    const { itemId } = req.params;
    const item = await OrderItem.findByPk(itemId, { include: [Order] });

    if (!item || item.Order.status !== 'OPEN') {
      return res.status(404).json({ message: 'Item no encontrado en una orden abierta.' });
    }

    const orderId = item.OrderId;
    await item.destroy();

    const updated = await Order.findByPk(orderId, { include: orderInclude });
    res.json(orderToJSONWithTotals(updated));
  } catch (error) {
    next(error);
  }
}

async function updateBilling(req, res, next) {
  try {
    const { id } = req.params;
    const { nit, invoiceName, notes } = req.body;

    const order = await Order.findByPk(id);
    if (!order || order.status !== 'OPEN') {
      return res.status(404).json({ message: 'Orden abierta no encontrada.' });
    }

    await order.update({ nit: nit || null, invoiceName: invoiceName || null, notes: notes || null });
    const updated = await Order.findByPk(id, { include: orderInclude });
    res.json(orderToJSONWithTotals(updated));
  } catch (error) {
    next(error);
  }
}

async function closeOrderAsPaid(req, res, next) {
  try {
    const { id } = req.params;
    const order = await Order.findByPk(id, { include: [OrderItem] });

    if (!order || order.status !== 'OPEN') {
      return res.status(404).json({ message: 'Orden abierta no encontrada.' });
    }

    if (!order.OrderItems.length) {
      return res.status(400).json({ message: 'No puedes cobrar una orden vacía.' });
    }

    await order.update({ status: 'PAID' });

    const openOrders = await Order.count({ where: { TableId: order.TableId, status: 'OPEN' } });
    if (openOrders === 0) {
      const table = await Table.findByPk(order.TableId);
      if (table) await table.update({ status: 'AVAILABLE' });
    }

    const updated = await Order.findByPk(id, { include: orderInclude });
    res.json(orderToJSONWithTotals(updated));
  } catch (error) {
    next(error);
  }
}

module.exports = {
  listOrdersByTable,
  getOrder,
  createOrder,
  addItem,
  updateItem,
  removeItem,
  updateBilling,
  closeOrderAsPaid
};
