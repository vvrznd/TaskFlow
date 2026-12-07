const statuses = ['Нужно сделать', 'В работе', 'Готово'];
const priorities = ['Низкий', 'Средний', 'Высокий'];

export function validateTask(data = {}, partial = false) {
  const errors = [];

  if (!partial || data.title !== undefined) {
    if (typeof data.title !== 'string' || !data.title.trim()) {
      errors.push('Название обязательно');
    }
  }

  if (!partial || data.project !== undefined) {
    if (typeof data.project !== 'string' || !data.project.trim()) {
      errors.push('Проект должен быть непустой строкой');
    }
  }

  if (data.status !== undefined && !statuses.includes(data.status)) {
    errors.push('Недопустимый статус');
  }

  if (data.priority !== undefined && !priorities.includes(data.priority)) {
    errors.push('Недопустимый приоритет');
  }

  if (data.dueDate !== undefined && data.dueDate !== null && data.dueDate !== '') {
    if (typeof data.dueDate !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(data.dueDate)) {
      errors.push('Дата должна иметь формат YYYY-MM-DD');
    }
  }

  if (data.description !== undefined && typeof data.description !== 'string') {
    errors.push('Описание должно быть строкой');
  }

  if (partial && Object.keys(data).length === 0) {
    errors.push('Передайте хотя бы одно поле для изменения');
  }

  return errors;
}

export { statuses, priorities };
