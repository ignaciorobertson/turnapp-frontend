// ─── Auth ────────────────────────────────────────────────────────────────────
export type Role = 'admin' | 'user';

export interface AuthUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: Role;
}

export interface AuthResponse {
  accessToken: string;
  user: AuthUser;
}

// ─── Usuario ─────────────────────────────────────────────────────────────────
export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone?: string;
  role: Role;
  isActive: boolean;
  createdAt: string;
}

// ─── Turno ───────────────────────────────────────────────────────────────────
export type AppointmentStatus = 'pending' | 'confirmed' | 'cancelled' | 'completed';

export interface Appointment {
  id: string;
  userId: string;
  user?: Pick<User, 'id' | 'firstName' | 'lastName' | 'email' | 'phone'>;
  startTime: string;
  endTime: string;
  status: AppointmentStatus;
  notes?: string;
  createdAt: string;
}

// ─── Horarios ────────────────────────────────────────────────────────────────
export interface Schedule {
  id: string;
  dayOfWeek: number; // 0=Dom ... 6=Sáb
  openTime: string;
  closeTime: string;
  isActive: boolean;
}

export interface BlockedSlot {
  id: string;
  startTime: string;
  endTime: string;
  reason?: string;
}

// ─── Negocio ─────────────────────────────────────────────────────────────────
export interface BusinessConfig {
  id: string;
  name: string;
  logoUrl?: string;
  phone?: string;
  email?: string;
  address?: string;
  appointmentDurationMinutes: number;
}

// ─── Mensajes ────────────────────────────────────────────────────────────────
export interface Message {
  id: string;
  userId: string;
  user?: Pick<User, 'id' | 'firstName' | 'lastName' | 'email'>;
  subject: string;
  body: string;
  isRead: boolean;
  createdAt: string;
}

// ─── API genérico ─────────────────────────────────────────────────────────────
export interface ApiError {
  message: string | string[];
  statusCode: number;
}
