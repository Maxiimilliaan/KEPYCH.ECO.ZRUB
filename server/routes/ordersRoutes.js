import express from 'express';
import { readDatabase, writeDatabase } from '../data/store.js';
import { requireAuth } from '../middleware/authMiddleware.js';

const router = express.Router();

/**
 * GET /api/v1/orders (Protected)
 * Returns orders owned by the authenticated user (plus seeded demo order for the primary client).
 */
router.get('/orders', requireAuth, (req, res) => {
  const db = readDatabase();
  const userOrders = db.orders.filter(
    o => o.userId === req.user.id || (!o.userId && req.user.id === 'usr-kepych-01')
  );
  return res.status(200).json({ orders: userOrders });
});

/**
 * POST /api/v1/orders (Protected)
 * Creates a new construction order and persists it to server/data/db.json.
 */
router.post('/orders', requireAuth, (req, res) => {
  const body = req.body || {};
  const totalPrice = Number(body.totalPrice);
  if (!Number.isFinite(totalPrice) || totalPrice <= 0) {
    return res.status(400).json({
      status: 400,
      message: 'Вкажіть коректну суму замовлення (totalPrice > 0).',
    });
  }

  const db = readDatabase();
  const numericId = Math.floor(8850 + Math.random() * 1100);
  const newId = `ZR-${numericId}`;
  const advance = Math.round(totalPrice * 0.5);

  const newOrder = {
    id: newId,
    userId: req.user.id,
    passportNumber: `№ ТП-${numericId}`,
    title: String(body.title || 'Індивідуальний проєкт зі зрубу').trim(),
    createdAt: new Date().toLocaleDateString('uk-UA'),
    progressPercent: 18,
    currentStage: 1,
    specs: {
      dimensions: body.dimensions || '4.0 × 4.0 м (16 м²)',
      material: body.material || 'Карпатська смерека Ø24–28 см',
      cutType: 'Канадська чаша з шипом',
      roof: body.roof || 'Бітумна черепиця Shinglas',
      coating: body.coating || 'Масло-віск Tikkurila Valtti',
      foreman: 'М. Федак (бригада №3)',
    },
    financials: {
      total: totalPrice,
      advance,
      advancePaid: false,
      remaining: totalPrice - advance,
    },
    messages: [
      {
        id: `msg-${Date.now()}`,
        author: 'Сервер KEPYCH ECO ZRUB',
        role: 'system',
        text: `Замовлення #${newId} збережено на сервері Express. Інженер-технолог готує 3D-проєкт та договір.`,
        timestamp: new Date().toLocaleTimeString('uk-UA', { hour: '2-digit', minute: '2-digit' }),
      },
    ],
  };

  db.orders.unshift(newOrder);
  writeDatabase(db);

  return res.status(201).json({ order: newOrder });
});

/**
 * PATCH /api/v1/orders/:id/stage (Protected)
 * Updates the current manufacturing stage (1..6) of an order.
 */
router.patch('/orders/:id/stage', requireAuth, (req, res) => {
  const stage = Number(req.body?.currentStage);
  if (!Number.isInteger(stage) || stage < 1 || stage > 6) {
    return res.status(400).json({
      status: 400,
      message: 'Етап виконання (currentStage) має бути цілим числом від 1 до 6.',
    });
  }

  const db = readDatabase();
  const idx = db.orders.findIndex(o => o.id === req.params.id && o.userId === req.user.id);
  if (idx === -1) {
    return res
      .status(404)
      .json({ status: 404, message: `Замовлення #${req.params.id} не знайдено.` });
  }

  const stagePercents = { 1: 18, 2: 34, 3: 52, 4: 75, 5: 90, 6: 100 };
  db.orders[idx] = {
    ...db.orders[idx],
    currentStage: stage,
    progressPercent: stagePercents[stage],
  };
  writeDatabase(db);

  return res.status(200).json({ order: db.orders[idx] });
});

/**
 * POST /api/v1/orders/:id/messages (Protected)
 * Appends a client message to the foreman log for a specific order.
 */
router.post('/orders/:id/messages', requireAuth, (req, res) => {
  const text = String(req.body?.text || '').trim();
  if (!text) {
    return res.status(400).json({ status: 400, message: 'Повідомлення не може бути порожнім.' });
  }

  const db = readDatabase();
  const idx = db.orders.findIndex(o => o.id === req.params.id && o.userId === req.user.id);
  if (idx === -1) {
    return res
      .status(404)
      .json({ status: 404, message: `Замовлення #${req.params.id} не знайдено.` });
  }

  const newMessage = {
    id: `msg-${Date.now()}`,
    author: req.user.fullName || 'Замовник',
    role: 'client',
    text,
    timestamp: new Date().toLocaleTimeString('uk-UA', { hour: '2-digit', minute: '2-digit' }),
  };

  db.orders[idx].messages = [...(db.orders[idx].messages || []), newMessage];
  writeDatabase(db);

  return res.status(201).json({ message: newMessage, order: db.orders[idx] });
});

/**
 * GET /api/v1/cameras (Protected)
 * Returns live workshop camera feeds telemetry.
 */
router.get('/cameras', requireAuth, (_req, res) => {
  const db = readDatabase();
  return res.status(200).json({ cameras: db.cameras });
});

export default router;
