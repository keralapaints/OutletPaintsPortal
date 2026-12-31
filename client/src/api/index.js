// One small object per backend module. Each call returns the response body.

import { http } from './http.js';

const body = (response) => response.data;

export const authApi = {
  login: (credentials) => http.post('/auth/login', credentials).then(body),
  me: () => http.get('/auth/me').then(body),
  changePassword: (payload) => http.put('/auth/password', payload).then(body),
};

export const outletsApi = {
  list: ({ includeInactive = false } = {}) => http.get('/outlets', { params: { includeInactive } }).then(body),
  create: (outlet) => http.post('/outlets', outlet).then(body),
  update: (id, outlet) => http.put(`/outlets/${id}`, outlet).then(body),
  remove: (id) => http.delete(`/outlets/${id}`).then(body),
};

export const productsApi = {
  list: ({ includeInactive = false } = {}) => http.get('/products', { params: { includeInactive } }).then(body),
  create: (product) => http.post('/products', product).then(body),
  update: (id, product) => http.put(`/products/${id}`, product).then(body),
  remove: (id) => http.delete(`/products/${id}`).then(body),
};

export const entriesApi = {
  lookup: (outletId, date) => http.get('/entries/lookup', { params: { outletId, date } }).then((res) => res.data.entry),
  save: (payload) => http.put('/entries', payload).then((res) => res.data.entry),
  remove: (id) => http.delete(`/entries/${id}`).then(body),
};

export const targetsApi = {
  list: (month) => http.get('/targets', { params: { month } }).then(body),
  save: (month, targets) => http.put('/targets', { month, targets }).then(body),
  reset: (month, outletId) => http.post('/targets/reset', { month, outletId }).then(body),
};

export const reportsApi = {
  daily: (date) => http.get('/reports/daily', { params: { date } }).then(body),
  monthly: (month) => http.get('/reports/monthly', { params: { month } }).then(body),
};

export const settingsApi = {
  get: () => http.get('/settings').then(body),
  update: (settings) => http.put('/settings', settings).then(body),
};
