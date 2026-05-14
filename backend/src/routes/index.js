const router = require('express').Router();
const menuRoutes = require('./menu.routes');
const tableRoutes = require('./table.routes');
const orderRoutes = require('./order.routes');

router.get('/health', (req, res) => res.json({ ok: true, service: 'restaurante-qr-api' }));
router.use('/menu', menuRoutes);
router.use('/tables', tableRoutes);
router.use('/orders', orderRoutes);

module.exports = router;
