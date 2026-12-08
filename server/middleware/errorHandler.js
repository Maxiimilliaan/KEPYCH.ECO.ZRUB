export function notFoundHandler(req, res) {
  res.status(404).json({
    status: 404,
    message: `API маршрут ${req.method} ${req.originalUrl} не знайдено.`,
    timestamp: new Date().toISOString(),
  });
}

export function errorHandler(err, _req, res, _next) {
  const status = err.status || 500;
  console.error('[Express API Error]', status, err.message);
  res.status(status).json({
    status,
    message: err.message || 'Внутрішня помилка сервера KEPYCH ECO ZRUB API.',
    timestamp: new Date().toISOString(),
  });
}
