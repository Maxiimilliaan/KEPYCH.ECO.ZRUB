import express from 'express';
import { readDatabase, writeDatabase } from '../data/store.js';
import { requireAuth } from '../middleware/authMiddleware.js';

const router = express.Router();

/**
 * POST /api/v1/consultations
 * Validates and persists a client consultation & 3D sketch request.
 */
router.post('/consultations', (req, res) => {
  const { name = '', phone = '', structureType = '', message = '' } = req.body || {};
  const cleanName = String(name).trim();
  const cleanPhone = String(phone).trim();
  const phoneDigits = cleanPhone.replace(/\D/g, '');

  if (cleanName.length < 2) {
    return res
      .status(400)
      .json({ status: 400, message: "Вкажіть коректне ім'я (щонайменше 2 символи)." });
  }
  if (phoneDigits.length < 10 || phoneDigits.length > 12) {
    return res.status(400).json({
      status: 400,
      message: 'Введіть коректний номер телефону у форматі +38 (0XX) XXX-XX-XX.',
    });
  }

  const db = readDatabase();
  const requestRecord = {
    id: `REQ-${Math.floor(1000 + Math.random() * 9000)}`,
    name: cleanName,
    phone: cleanPhone,
    structureType: String(structureType || 'Альтанка з дикого зрубу').trim(),
    message: String(message).trim(),
    status: 'received',
    createdAt: new Date().toLocaleString('uk-UA'),
  };

  db.consultations.unshift(requestRecord);
  writeDatabase(db);

  return res.status(201).json({ request: requestRecord });
});

/**
 * GET /api/v1/consultations (Protected)
 */
router.get('/consultations', requireAuth, (_req, res) => {
  const db = readDatabase();
  return res.status(200).json({ consultations: db.consultations });
});

export default router;
