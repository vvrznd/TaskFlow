const clientInputErrorCodes = new Set([
  '22P02', // invalid_text_representation
  '22007', // invalid_datetime_format
  '22008', // datetime_field_overflow
  '22001', // string_data_right_truncation
  '23502', // not_null_violation
  '23514', // check_violation
]);

export function errorHandler(err, req, res, next) {
  console.error(err);
  if (res.headersSent) return next(err);

  if (clientInputErrorCodes.has(err.code)) {
    return res.status(400).json({ message: 'Переданы некорректные данные' });
  }

  res.status(err.status || 500).json({
    message: err.status ? err.message : 'Внутренняя ошибка сервера',
  });
}
