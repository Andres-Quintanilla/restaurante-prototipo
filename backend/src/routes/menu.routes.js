const router = require('express').Router();
const { listMenu, createMenuItem } = require('../controllers/menu.controller');

router.get('/', listMenu);
router.post('/', createMenuItem);

module.exports = router;
