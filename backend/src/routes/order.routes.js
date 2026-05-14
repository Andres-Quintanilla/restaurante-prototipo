const router = require('express').Router();
const {
  listOrdersByTable,
  getOrder,
  createOrder,
  addItem,
  updateItem,
  removeItem,
  updateBilling,
  closeOrderAsPaid
} = require('../controllers/order.controller');

router.get('/table/:tableId', listOrdersByTable);
router.get('/:id', getOrder);
router.post('/', createOrder);
router.post('/:id/items', addItem);
router.patch('/items/:itemId', updateItem);
router.delete('/items/:itemId', removeItem);
router.patch('/:id/billing', updateBilling);
router.patch('/:id/pay', closeOrderAsPaid);

module.exports = router;
