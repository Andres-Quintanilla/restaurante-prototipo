const sequelize = require('../config/database');
const Table = require('./Table');
const MenuItem = require('./MenuItem');
const Order = require('./Order');
const OrderItem = require('./OrderItem');

Table.hasMany(Order, { foreignKey: { allowNull: false }, onDelete: 'CASCADE' });
Order.belongsTo(Table);

Order.hasMany(OrderItem, { foreignKey: { allowNull: false }, onDelete: 'CASCADE' });
OrderItem.belongsTo(Order);

MenuItem.hasMany(OrderItem, { foreignKey: { allowNull: false }, onDelete: 'RESTRICT' });
OrderItem.belongsTo(MenuItem);

module.exports = {
  sequelize,
  Table,
  MenuItem,
  Order,
  OrderItem
};
