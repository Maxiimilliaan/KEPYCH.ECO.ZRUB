import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import bcrypt from 'bcryptjs';
import {
  SEED_CAMERAS,
  SEED_ORDERS,
  SEED_PORTFOLIO,
  SEED_PRODUCTS,
} from '../../src/api/mockDatabase.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DB_FILE_PATH = path.join(__dirname, 'db.json');

function createInitialDatabase() {
  const defaultPasswordHash = bcrypt.hashSync('12345678', 10);

  return {
    users: [
      {
        id: 'usr-kepych-01',
        fullName: 'Кепич Максим Васильович',
        email: 'maksym.kepych@student.uzhnu.edu.ua',
        phone: '+380974004463',
        role: 'client',
        verified: true,
        passwordHash: defaultPasswordHash,
        createdAt: '2026-10-18T10:00:00.000Z',
      },
    ],
    products: SEED_PRODUCTS,
    portfolio: SEED_PORTFOLIO,
    cameras: SEED_CAMERAS,
    orders: SEED_ORDERS.map(order => ({
      ...order,
      userId: 'usr-kepych-01',
    })),
    consultations: [],
  };
}

function ensureDatabaseFile() {
  if (!fs.existsSync(DB_FILE_PATH)) {
    const initial = createInitialDatabase();
    fs.writeFileSync(DB_FILE_PATH, JSON.stringify(initial, null, 2), 'utf-8');
  }
}

export function readDatabase() {
  ensureDatabaseFile();
  const raw = fs.readFileSync(DB_FILE_PATH, 'utf-8');
  return JSON.parse(raw);
}

export function writeDatabase(nextDb) {
  fs.writeFileSync(DB_FILE_PATH, JSON.stringify(nextDb, null, 2), 'utf-8');
}

export function sanitizeUser(user, authProvider = 'Password JWT') {
  if (!user) return null;
  return {
    id: user.id,
    fullName: user.fullName,
    email: user.email,
    phone: user.phone,
    role: user.role || 'client',
    verified: Boolean(user.verified),
    authProvider,
  };
}
