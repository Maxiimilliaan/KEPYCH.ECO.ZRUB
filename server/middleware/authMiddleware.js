import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'kepych_eco_zrub_uzhnu_2026_secret_key';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';

export function signAccessToken(userPayload) {
  return jwt.sign(
    {
      sub: userPayload.id,
      id: userPayload.id,
      fullName: userPayload.fullName,
      email: userPayload.email,
      phone: userPayload.phone,
      role: userPayload.role || 'client',
      authProvider: userPayload.authProvider || 'Password JWT',
      verified: Boolean(userPayload.verified),
    },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN }
  );
}

export function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      status: 401,
      message: 'Відсутній заголовок авторизації Bearer JWT. Увійдіть у кабінет замовника.',
    });
  }

  const token = authHeader.slice(7).trim();
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    return next();
  } catch {
    return res.status(401).json({
      status: 401,
      message: 'Невалідний або прострочений JWT-токен. Авторизуйтесь повторно.',
    });
  }
}
