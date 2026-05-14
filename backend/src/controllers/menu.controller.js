const { MenuItem } = require('../models');

async function listMenu(req, res, next) {
  try {
    const items = await MenuItem.findAll({
      where: { isAvailable: true },
      order: [['category', 'ASC'], ['name', 'ASC']]
    });
    res.json(items);
  } catch (error) {
    next(error);
  }
}

async function createMenuItem(req, res, next) {
  try {
    const { name, description, category, price, imageUrl } = req.body;

    if (!name || !description || !category || !price) {
      return res.status(400).json({ message: 'Faltan datos del producto.' });
    }

    const item = await MenuItem.create({ name, description, category, price, imageUrl });
    res.status(201).json(item);
  } catch (error) {
    next(error);
  }
}

module.exports = { listMenu, createMenuItem };
