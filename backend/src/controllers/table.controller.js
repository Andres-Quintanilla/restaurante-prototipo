const QRCode = require('qrcode');
const { Table, Order, OrderItem, MenuItem } = require('../models');
const { ordersWithTotals } = require('../utils/orderTotals');

async function listTables(req, res, next) {
  try {
    const tables = await Table.findAll({ order: [['number', 'ASC']] });
    res.json(tables);
  } catch (error) {
    next(error);
  }
}

async function getTableByToken(req, res, next) {
  try {
    const { token } = req.params;

    const table = await Table.findOne({ where: { qrToken: token } });
    if (!table) return res.status(404).json({ message: 'Mesa no encontrada.' });

    const orders = await Order.findAll({
      where: { TableId: table.id, status: 'OPEN' },
      include: [{ model: OrderItem, include: [MenuItem] }],
      order: [['createdAt', 'ASC']]
    });

    res.json({ table, orders: ordersWithTotals(orders) });
  } catch (error) {
    next(error);
  }
}

async function getTableQr(req, res, next) {
  try {
    const { id } = req.params;
    const table = await Table.findByPk(id);
    if (!table) return res.status(404).json({ message: 'Mesa no encontrada.' });

    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
    const qrUrl = `${frontendUrl}/cliente/${table.qrToken}`;
    const qrDataUrl = await QRCode.toDataURL(qrUrl);

    res.json({ tableId: table.id, tableName: table.name, qrUrl, qrDataUrl });
  } catch (error) {
    next(error);
  }
}

module.exports = { listTables, getTableByToken, getTableQr };
