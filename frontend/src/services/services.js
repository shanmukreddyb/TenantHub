import api from './api';

export const authService = {
  login:    (data) => api.post('/api/auth/login', data),
  register: (data) => api.post('/api/auth/register', data),
  me:       ()     => api.get('/api/auth/me'),
};

export const employeeService = {
  getAll:   ()           => api.get('/api/employees'),
  getById:  (id)         => api.get(`/api/employees/${id}`),
  create:   (data)       => api.post('/api/employees', data),
  update:   (id, data)   => api.put(`/api/employees/${id}`, data),
  delete:   (id)         => api.delete(`/api/employees/${id}`),
};

export const taskService = {
  getAll:   ()           => api.get('/api/tasks'),
  getById:  (id)         => api.get(`/api/tasks/${id}`),
  create:   (data)       => api.post('/api/tasks', data),
  update:   (id, data)   => api.put(`/api/tasks/${id}`, data),
  delete:   (id)         => api.delete(`/api/tasks/${id}`),
};

export const organizationService = {
  getMe:    ()     => api.get('/api/organizations/me'),
  updateMe: (data) => api.put('/api/organizations/me', data),
};

export const adminService = {
  getStats:        ()   => api.get('/api/administrator/stats'),
  getOrganizations:()   => api.get('/api/administrator/organizations'),
  getOrganization: (id) => api.get(`/api/administrator/organizations/${id}`),
  getUsers:        ()   => api.get('/api/administrator/users'),
  deleteOrg:       (id) => api.delete(`/api/administrator/organizations/${id}`),
};
