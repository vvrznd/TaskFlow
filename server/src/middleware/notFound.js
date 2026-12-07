export function notFound(req, res, next) {
  res.status(404).json({ message: `Маршрут ${req.method} ${req.originalUrl} не найден` });
}
