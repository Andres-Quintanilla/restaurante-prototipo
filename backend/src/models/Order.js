const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Order = sequelize.define('Order', {
  accountName: {
    type: DataTypes.STRING,
    allowNull: false,
    defaultValue: 'Cuenta principal'
  },
  status: {
    type: DataTypes.ENUM('OPEN', 'PAID', 'CANCELLED'),
    defaultValue: 'OPEN'
  },
  nit: {
    type: DataTypes.STRING,
    allowNull: true
  },
  invoiceName: {
    type: DataTypes.STRING,
    allowNull: true
  },
  notes: {
    type: DataTypes.TEXT,
    allowNull: true
  }
});

module.exports = Order;
