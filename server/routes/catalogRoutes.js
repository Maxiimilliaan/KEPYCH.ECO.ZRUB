import express from 'express';
import { readDatabase } from '../data/store.js';

const router = express.Router();

/**
 * GET /api/v1/products
 * Supports query params: ?category=gazebo&search=дуб&sort=price-asc
 */
router.get('/products', (req, res) => {
  const { category = 'all', search = '', sort = 'default' } = req.query;
  const db = readDatabase();
  let items = [...db.products];

  if (category && category !== 'all') {
    items = items.filter(item => item.category === category);
  }

  if (search && String(search).trim()) {
    const q = String(search).trim().toLowerCase();
    items = items.filter(
      item =>
        item.name.toLowerCase().includes(q) ||
        item.material.toLowerCase().includes(q) ||
        item.desc.toLowerCase().includes(q) ||
        item.id.toLowerCase().includes(q)
    );
  }

  if (sort === 'price-asc') {
    items.sort((a, b) => a.priceValue - b.priceValue);
  } else if (sort === 'price-desc') {
    items.sort((a, b) => b.priceValue - a.priceValue);
  }

  return res.status(200).json({
    items,
    total: items.length,
    fetchedAt: new Date().toISOString(),
  });
});

/**
 * GET /api/v1/products/:id
 */
router.get('/products/:id', (req, res) => {
  const db = readDatabase();
  const product = db.products.find(p => p.id.toLowerCase() === req.params.id.toLowerCase());
  if (!product) {
    return res.status(404).json({
      status: 404,
      message: `Виріб з кодом ${req.params.id} не знайдено.`,
    });
  }
  return res.status(200).json(product);
});

/**
 * GET /api/v1/portfolio
 * Supports query param: ?category=all|gazebo|house|swing|custom
 */
router.get('/portfolio', (req, res) => {
  const { category = 'all' } = req.query;
  const db = readDatabase();
  const allItems = db.portfolio;
  const items =
    category === 'all' ? [...allItems] : allItems.filter(item => item.category === category);

  const counts = {
    all: allItems.length,
    gazebo: allItems.filter(i => i.category === 'gazebo').length,
    house: allItems.filter(i => i.category === 'house').length,
    swing: allItems.filter(i => i.category === 'swing').length,
    custom: allItems.filter(i => i.category === 'custom').length,
  };

  return res.status(200).json({ items, counts });
});

export default router;
