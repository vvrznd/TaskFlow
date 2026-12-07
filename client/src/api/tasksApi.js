import { request } from './http.js';

export const getTasks = () => request('/tasks');
export const getTask = (id) => request(`/tasks/${id}`);
export const createTask = (data) => request('/tasks', {
  method: 'POST',
  body: JSON.stringify(data),
});
export const updateTask = (id, data) => request(`/tasks/${id}`, {
  method: 'PATCH',
  body: JSON.stringify(data),
});
export const deleteTask = (id) => request(`/tasks/${id}`, {
  method: 'DELETE',
});
export const getStats = () => request('/stats');
