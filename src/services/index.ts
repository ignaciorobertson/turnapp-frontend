import api from './api';
import type {
  AuthResponse,
  User,
  Appointment,
  Schedule,
  BusinessConfig,
  Message,
} from '@/types';

// ─── Auth ─────────────────────────────────────────────────────────────────────
export const authService = {
  register: (data: { email: string; password: string; firstName: string; lastName: string; phone?: string }) =>
    api.post<AuthResponse>('/auth/register', data).then(r => r.data),

  login: (data: { email: string; password: string }) =>
    api.post<AuthResponse>('/auth/login', data).then(r => r.data),

  forgotPassword: (email: string) =>
    api.post('/auth/forgot-password', { email }).then(r => r.data),

  resetPassword: (token: string, newPassword: string) =>
    api.post('/auth/reset-password', { token, newPassword }).then(r => r.data),
};

// ─── Perfil ───────────────────────────────────────────────────────────────────
export const profileService = {
  get: () =>
    api.get<User>('/profile').then(r => r.data),

  update: (data: Partial<Pick<User, 'firstName' | 'lastName' | 'phone'>>) =>
    api.patch<User>('/profile', data).then(r => r.data),

  changePassword: (currentPassword: string, newPassword: string) =>
    api.patch('/profile/change-password', { currentPassword, newPassword }).then(r => r.data),
};

// ─── Usuarios (Admin) ─────────────────────────────────────────────────────────
export const usersService = {
  getAll: (search?: string) =>
    api.get<User[]>('/users', { params: { search } }).then(r => r.data),

  getOne: (id: string) =>
    api.get<User>(`/users/${id}`).then(r => r.data),

  create: (data: Partial<User> & { password: string }) =>
    api.post<User>('/users', data).then(r => r.data),

  update: (id: string, data: Partial<User>) =>
    api.patch<User>(`/users/${id}`, data).then(r => r.data),

  deactivate: (id: string) =>
    api.delete(`/users/${id}`).then(r => r.data),

  getAppointments: (id: string) =>
    api.get<Appointment[]>('/appointments', { params: { userId: id } }).then(r => r.data),
};

// ─── Turnos ───────────────────────────────────────────────────────────────────
export const appointmentsService = {
  getAvailableSlots: (date: string) =>
    api.get<string[]>('/appointments/available', { params: { date } }).then(r => r.data),

  getAll: (params?: { date?: string; status?: string; userId?: string }) =>
    api.get<Appointment[]>('/appointments', { params }).then(r => r.data),

  create: (data: { startTime: string; notes?: string; userId?: string }) =>
    api.post<Appointment>('/appointments', data).then(r => r.data),

  cancel: (id: string) =>
    api.patch<Appointment>(`/appointments/${id}/cancel`).then(r => r.data),

  reschedule: (id: string, newStartTime: string) =>
    api.patch<Appointment>(`/appointments/${id}/reschedule`, { newStartTime }).then(r => r.data),
};

// ─── Horarios (Admin) ─────────────────────────────────────────────────────────
export const schedulesService = {
  getAll: () =>
    api.get<Schedule[]>('/schedules').then(r => r.data),

  update: (id: string, data: Partial<Schedule>) =>
    api.patch<Schedule>(`/schedules/${id}`, data).then(r => r.data),
};

// ─── Negocio ──────────────────────────────────────────────────────────────────
export const businessService = {
  get: () =>
    api.get<BusinessConfig>('/business').then(r => r.data),

  update: (data: Partial<BusinessConfig>) =>
    api.patch<BusinessConfig>('/business', data).then(r => r.data),
};

// ─── Mensajes ─────────────────────────────────────────────────────────────────
export const messagesService = {
  getAll: () =>
    api.get<Message[]>('/messages').then(r => r.data),

  markAsRead: (id: string) =>
    api.patch(`/messages/${id}/read`).then(r => r.data),

  send: (data: { subject: string; body: string }) =>
    api.post<Message>('/messages', data).then(r => r.data),
};
