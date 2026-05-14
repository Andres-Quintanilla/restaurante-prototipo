const router = require('express').Router();
const { listTables, getTableByToken, getTableQr } = require('../controllers/table.controller');

router.get('/', listTables);
router.get('/token/:token', getTableByToken);
router.get('/:id/qr', getTableQr);

module.exports = router;
