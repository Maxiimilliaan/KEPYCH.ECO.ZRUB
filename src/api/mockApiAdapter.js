import {
  SEED_CAMERAS,
  SEED_ORDERS,
  SEED_PORTFOLIO,
  SEED_PRODUCTS,
  STORAGE_KEYS,
  readStoredArray,
  writeStoredJson,
} from './mockDatabase';

const SIMULATED_DELAY_MS = 220;

const delay = ms => new Promise(resolve => setTimeout(resolve, ms));

function buildResponse(config, status, data, statusText = 'OK') {
  return {
    data,
    status,
    statusText,
    headers: { 'content-type': 'application/json', 'x-powered-by': 'KEPYCH-ECO-ZRUB-API/1.0' },
    config,
    request: {},
  };
}

function buildError(config, status, message) {
  const err = new Error(message);
  err.isAxiosError = true;
  err.config = config;
  err.response = buildResponse(config, status, { message, status }, 'Error');
  return err;
}

function createFakeJwt(payload) {
  const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const body = btoa(
    unescape(
      encodeURIComponent(
        JSON.stringify({
          ...payload,
          iat: Math.floor(Date.now() / 1000),
          exp: Math.floor(Date.now() / 1000) + 60 * 60 * 24 * 7,
        })
      )
    )
  );
  const sig = 'kepych_eco_zrub_signature_256bit';
  return `${header}.${body}.${sig}`;
}

function decodeJwtPayload(token) {
  try {
    const parts = String(token || '').split('.');
    if (parts.length !== 3) return null;
    return JSON.parse(decodeURIComponent(escape(atob(parts[1]))));
  } catch {
    return null;
  }
}

function getBearerUser(config) {
  const authHeader =
    config.headers?.Authorization ||
    config.headers?.authorization ||
    (typeof config.headers?.get === 'function' ? config.headers.get('Authorization') : '');
  if (!authHeader || !String(authHeader).startsWith('Bearer ')) return null;
  const token = String(authHeader).slice(7).trim();
  return decodeJwtPayload(token);
}

let activeOtpCode = '884210';

/**
 * Custom Axios adapter providing a full RESTful API simulation with JWT auth,
 * query filtering, sorting, and LocalStorage persistence.
 */
export async function mockApiAdapter(config) {
  await delay(SIMULATED_DELAY_MS);

  const method = (config.method || 'get').toLowerCase();
  const rawUrl = config.url || '/';
  const [pathname, queryString] = rawUrl.split('?');
  const urlParams = new URLSearchParams(queryString || '');
  const mergedParams = {
    ...Object.fromEntries(urlParams.entries()),
    ...(config.params || {}),
  };

  let body = {};
  if (config.data) {
    body = typeof config.data === 'string' ? JSON.parse(config.data) : config.data;
  }

  // --- PRODUCTS CATALOG ---
  if (method === 'get' && pathname === '/products') {
    const { category = 'all', search = '', sort = 'default' } = mergedParams;
    let items = [...SEED_PRODUCTS];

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

    return buildResponse(config, 200, {
      items,
      total: items.length,
      fetchedAt: new Date().toISOString(),
    });
  }

  if (method === 'get' && pathname.startsWith('/products/')) {
    const productId = pathname.replace('/products/', '');
    const product = SEED_PRODUCTS.find(item => item.id === productId);
    if (!product) {
      throw buildError(config, 404, `Виріб з кодом ${productId} не знайдено.`);
    }
    return buildResponse(config, 200, product);
  }

  // --- PORTFOLIO GALLERY ---
  if (method === 'get' && pathname === '/portfolio') {
    const { category = 'all' } = mergedParams;
    const items =
      category === 'all'
        ? [...SEED_PORTFOLIO]
        : SEED_PORTFOLIO.filter(item => item.category === category);

    const counts = {
      all: SEED_PORTFOLIO.length,
      gazebo: SEED_PORTFOLIO.filter(i => i.category === 'gazebo').length,
      house: SEED_PORTFOLIO.filter(i => i.category === 'house').length,
      swing: SEED_PORTFOLIO.filter(i => i.category === 'swing').length,
      custom: SEED_PORTFOLIO.filter(i => i.category === 'custom').length,
    };

    return buildResponse(config, 200, { items, counts });
  }

  // --- AUTHENTICATION ---
  if (method === 'post' && pathname === '/auth/otp/request') {
    const identifier = String(body.identifier || '').trim();
    if (!identifier || identifier.length < 5) {
      throw buildError(
        config,
        400,
        'Введіть коректний номер телефону або email для отримання коду.'
      );
    }
    activeOtpCode = String(Math.floor(100000 + Math.random() * 900000));
    return buildResponse(config, 200, {
      sent: true,
      channel: identifier.includes('@') ? 'Email / Telegram' : 'SMS / Telegram',
      demoCode: activeOtpCode,
      expiresInSeconds: 180,
    });
  }

  if (method === 'post' && pathname === '/auth/login') {
    const { method: authMethod = 'otp', identifier = '', secret = '' } = body;
    const cleanId = String(identifier).trim();

    if (!cleanId) {
      throw buildError(config, 400, 'Будь ласка, введіть email або номер телефону.');
    }

    if (authMethod === 'otp') {
      const cleanCode = String(secret).trim();
      if (cleanCode !== activeOtpCode && cleanCode !== '884210') {
        throw buildError(
          config,
          401,
          `Невірний одноразовий код. Використайте надісланий код (${activeOtpCode}) або 884210.`
        );
      }
    } else if (authMethod === 'pass') {
      if (String(secret).trim().length < 6) {
        throw buildError(config, 401, 'Пароль має містити щонайменше 6 символів.');
      }
    }

    const user = {
      id: 'usr-kepych-01',
      fullName: cleanId.includes('kepych') ? 'Кепич Максим Васильович' : 'Замовник KEPYCH ZRUB',
      email: cleanId.includes('@') ? cleanId : 'maksym.kepych@student.uzhnu.edu.ua',
      phone: cleanId.includes('@') ? '+38 (097) 400-4463' : cleanId,
      role: 'client',
      authProvider: authMethod === 'otp' ? 'OTP Verification' : 'Password JWT',
      verified: true,
    };

    const token = createFakeJwt(user);
    return buildResponse(config, 200, { user, token });
  }

  if (method === 'post' && pathname === '/auth/diia') {
    const user = {
      id: 'usr-kepych-diia',
      fullName: 'Кепич Максим Васильович',
      email: 'maksym.kepych@student.uzhnu.edu.ua',
      phone: '+38 (097) 400-4463',
      role: 'client',
      authProvider: 'Дія.Підпис SSO',
      verified: true,
    };
    const token = createFakeJwt(user);
    return buildResponse(config, 200, { user, token });
  }

  if (method === 'get' && pathname === '/auth/me') {
    const payload = getBearerUser(config);
    if (!payload) {
      throw buildError(config, 401, 'Сесія відсутня або термін дії токена закінчився.');
    }
    return buildResponse(config, 200, { user: payload });
  }

  if (method === 'post' && pathname === '/auth/logout') {
    return buildResponse(config, 200, { loggedOut: true });
  }

  // --- CLIENT ORDERS (PROTECTED) ---
  if (method === 'get' && pathname === '/orders') {
    const payload = getBearerUser(config);
    if (!payload) {
      throw buildError(config, 401, 'Для перегляду замовлень необхідна авторизація.');
    }
    const orders = readStoredArray(STORAGE_KEYS.ORDERS, SEED_ORDERS);
    return buildResponse(config, 200, { orders });
  }

  if (method === 'post' && pathname === '/orders') {
    const payload = getBearerUser(config);
    if (!payload) {
      throw buildError(config, 401, 'Для оформлення замовлення увійдіть у кабінет.');
    }

    const orders = readStoredArray(STORAGE_KEYS.ORDERS, SEED_ORDERS);
    const numericId = Math.floor(8850 + Math.random() * 1100);
    const newId = `ZR-${numericId}`;
    const total = Number(body.totalPrice) || 45000;
    const advance = Math.round(total * 0.5);

    const newOrder = {
      id: newId,
      passportNumber: `№ ТП-${numericId}`,
      title: body.title || 'Індивідуальний проєкт зі зрубу',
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
        total,
        advance,
        advancePaid: false,
        remaining: total - advance,
      },
      messages: [
        {
          id: `msg-${Date.now()}`,
          author: 'Система KEPYCH ECO ZRUB',
          role: 'system',
          text: `Замовлення #${newId} успішно зареєстровано. Інженер-технолог готує 3D-проєкт та договір.`,
          timestamp: new Date().toLocaleTimeString('uk-UA', {
            hour: '2-digit',
            minute: '2-digit',
          }),
        },
      ],
    };

    const updatedOrders = [newOrder, ...orders];
    writeStoredJson(STORAGE_KEYS.ORDERS, updatedOrders);
    return buildResponse(config, 201, { order: newOrder });
  }

  if (method === 'post' && /^\/orders\/[^/]+\/messages$/.test(pathname)) {
    const payload = getBearerUser(config);
    if (!payload) {
      throw buildError(config, 401, 'Авторизуйтесь для надсилання повідомлень бригадиру.');
    }

    const orderId = pathname.split('/')[2];
    const text = String(body.text || '').trim();
    if (!text) {
      throw buildError(config, 400, 'Повідомлення не може бути порожнім.');
    }

    const orders = readStoredArray(STORAGE_KEYS.ORDERS, SEED_ORDERS);
    const targetIndex = orders.findIndex(o => o.id === orderId);
    if (targetIndex === -1) {
      throw buildError(config, 404, `Замовлення #${orderId} не знайдено.`);
    }

    const newMsg = {
      id: `msg-${Date.now()}`,
      author: payload.fullName || 'Замовник',
      role: 'client',
      text,
      timestamp: new Date().toLocaleTimeString('uk-UA', { hour: '2-digit', minute: '2-digit' }),
    };

    const updatedOrder = {
      ...orders[targetIndex],
      messages: [...(orders[targetIndex].messages || []), newMsg],
    };
    orders[targetIndex] = updatedOrder;
    writeStoredJson(STORAGE_KEYS.ORDERS, orders);

    return buildResponse(config, 201, { message: newMsg, order: updatedOrder });
  }

  // --- LIVE CAMERAS ---
  if (method === 'get' && pathname === '/cameras') {
    return buildResponse(config, 200, { cameras: SEED_CAMERAS });
  }

  // --- CONSULTATION REQUESTS ---
  if (method === 'post' && pathname === '/consultations') {
    const { name = '', phone = '', structureType = '', message = '' } = body;
    if (String(name).trim().length < 2) {
      throw buildError(config, 400, "Вкажіть коректне ім'я (щонайменше 2 символи).");
    }
    const digits = String(phone).replace(/\D/g, '');
    if (digits.length < 10) {
      throw buildError(
        config,
        400,
        'Введіть коректний номер телефону у форматі +38 (0XX) XXX-XX-XX.'
      );
    }

    const consultations = readStoredArray(STORAGE_KEYS.CONSULTATIONS, []);
    const requestRecord = {
      id: `REQ-${Math.floor(1000 + Math.random() * 9000)}`,
      name: String(name).trim(),
      phone: String(phone).trim(),
      structureType,
      message: String(message).trim(),
      status: 'received',
      createdAt: new Date().toLocaleString('uk-UA'),
    };
    writeStoredJson(STORAGE_KEYS.CONSULTATIONS, [requestRecord, ...consultations]);

    return buildResponse(config, 201, { request: requestRecord });
  }

  throw buildError(config, 404, `API endpoint ${method.toUpperCase()} ${pathname} не знайдено.`);
}
