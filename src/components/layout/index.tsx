import { ReactNode, useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Users, Calendar, Settings,
  MessageSquare, LogOut, Menu, X, Clock,
} from 'lucide-react';
import { useAuth } from '@/store/AuthContext';
import { useQuery } from '@tanstack/react-query';
import { businessService } from '@/services';

// ─── Sidebar Admin ────────────────────────────────────────────────────────────
const ADMIN_NAV = [
  { to: '/admin',           icon: LayoutDashboard, label: 'Dashboard',  exact: true },
  { to: '/admin/users',     icon: Users,            label: 'Usuarios'               },
  { to: '/admin/calendar',  icon: Calendar,         label: 'Calendario'             },
  { to: '/admin/messages',  icon: MessageSquare,    label: 'Mensajes'               },
  { to: '/admin/settings',  icon: Settings,         label: 'Configuración'          },
];

// ─── Navbar Usuario ───────────────────────────────────────────────────────────
const USER_NAV = [
  { to: '/dashboard',      icon: LayoutDashboard, label: 'Inicio'    },
  { to: '/appointments',   icon: Calendar,        label: 'Mis Turnos' },
  { to: '/profile',        icon: Users,           label: 'Perfil'     },
  { to: '/contact',        icon: MessageSquare,   label: 'Contacto'   },
];

function Logo({ name }: { name: string }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
      <div style={{
        width: 32, height: 32, borderRadius: 'var(--radius-md)',
        background: 'var(--color-accent)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>
        <Clock size={18} color="white" />
      </div>
      <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 'var(--text-md)', color: 'var(--color-text-primary)' }}>
        {name}
      </span>
    </div>
  );
}

// ─── Layout Admin ─────────────────────────────────────────────────────────────
export function AdminLayout({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);

  const { data: business } = useQuery({
    queryKey: ['business'],
    queryFn: businessService.get,
    staleTime: 1000 * 60 * 5,
  });

  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--color-bg)' }}>
      {/* Sidebar */}
      <aside style={{
        width: collapsed ? 64 : 220,
        minHeight: '100vh',
        background: 'var(--color-surface)',
        borderRight: '1px solid var(--color-border)',
        display: 'flex', flexDirection: 'column',
        transition: 'width 200ms ease',
        flexShrink: 0,
        position: 'sticky', top: 0, height: '100vh', overflowY: 'auto',
      }}>
        {/* Logo */}
        <div style={{ padding: 'var(--space-4) var(--space-4)', display: 'flex', alignItems: 'center', justifyContent: collapsed ? 'center' : 'space-between', borderBottom: '1px solid var(--color-border)', minHeight: 60 }}>
          {!collapsed && <Logo name={business?.name || 'TurnApp'} />}
          <button onClick={() => setCollapsed(c => !c)} style={{ background: 'none', border: 'none', color: 'var(--color-text-tertiary)', cursor: 'pointer', padding: 4, borderRadius: 'var(--radius-sm)' }}>
            {collapsed ? <Menu size={18} /> : <X size={18} />}
          </button>
        </div>

        {/* Nav */}
        <nav style={{ flex: 1, padding: 'var(--space-3) var(--space-2)' }}>
          {ADMIN_NAV.map(({ to, icon: Icon, label, exact }) => (
            <NavLink
              key={to}
              to={to}
              end={exact}
              style={({ isActive }) => ({
                display: 'flex', alignItems: 'center',
                gap: 'var(--space-3)',
                padding: collapsed ? '10px 0' : '9px 12px',
                borderRadius: 'var(--radius-md)',
                color: isActive ? 'var(--color-accent)' : 'var(--color-text-secondary)',
                background: isActive ? 'var(--color-accent-light)' : 'transparent',
                fontWeight: isActive ? 600 : 400,
                fontSize: 'var(--text-sm)',
                textDecoration: 'none',
                marginBottom: 2,
                justifyContent: collapsed ? 'center' : 'flex-start',
                transition: 'all var(--transition)',
              })}
            >
              <Icon size={18} strokeWidth={isActive => isActive ? 2.2 : 1.8} />
              {!collapsed && label}
            </NavLink>
          ))}
        </nav>

        {/* User + Logout */}
        <div style={{ borderTop: '1px solid var(--color-border)', padding: 'var(--space-3) var(--space-2)' }}>
          {!collapsed && (
            <div style={{ padding: '6px 12px', marginBottom: 4 }}>
              <p style={{ fontSize: 'var(--text-xs)', fontWeight: 600, color: 'var(--color-text-primary)' }}>
                {user?.firstName} {user?.lastName}
              </p>
              <p style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-tertiary)' }}>Administrador</p>
            </div>
          )}
          <button
            onClick={handleLogout}
            style={{
              display: 'flex', alignItems: 'center', gap: 'var(--space-3)',
              width: '100%', padding: collapsed ? '10px 0' : '9px 12px',
              borderRadius: 'var(--radius-md)',
              background: 'none', border: 'none',
              color: 'var(--color-text-secondary)',
              cursor: 'pointer', fontSize: 'var(--text-sm)',
              justifyContent: collapsed ? 'center' : 'flex-start',
            }}
          >
            <LogOut size={18} />
            {!collapsed && 'Cerrar sesión'}
          </button>
        </div>
      </aside>

      {/* Contenido */}
      <main style={{ flex: 1, padding: 'var(--space-8)', overflowX: 'hidden' }}>
        {children}
      </main>
    </div>
  );
}

// ─── Layout Usuario ───────────────────────────────────────────────────────────
export function UserLayout({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const { data: business } = useQuery({
    queryKey: ['business'],
    queryFn: businessService.get,
    staleTime: 1000 * 60 * 5,
  });

  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <div style={{ minHeight: '100vh', background: 'var(--color-bg)' }}>
      {/* Topbar */}
      <header style={{
        background: 'var(--color-surface)',
        borderBottom: '1px solid var(--color-border)',
        position: 'sticky', top: 0, zIndex: 30,
      }}>
        <div style={{ maxWidth: 900, margin: '0 auto', padding: '0 var(--space-4)', height: 58, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Logo name={business?.name || 'TurnApp'} />

          {/* Desktop nav */}
          <nav style={{ display: 'flex', gap: 'var(--space-1)' }}>
            {USER_NAV.map(({ to, label }) => (
              <NavLink
                key={to}
                to={to}
                style={({ isActive }) => ({
                  padding: '6px 12px',
                  borderRadius: 'var(--radius-md)',
                  fontSize: 'var(--text-sm)',
                  fontWeight: isActive ? 600 : 400,
                  color: isActive ? 'var(--color-accent)' : 'var(--color-text-secondary)',
                  background: isActive ? 'var(--color-accent-light)' : 'transparent',
                  textDecoration: 'none',
                })}
              >
                {label}
              </NavLink>
            ))}
          </nav>

          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
            <span style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-secondary)' }}>
              {user?.firstName}
            </span>
            <button
              onClick={handleLogout}
              style={{ background: 'none', border: 'none', color: 'var(--color-text-tertiary)', cursor: 'pointer', display: 'flex', alignItems: 'center' }}
            >
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </header>

      <main style={{ maxWidth: 900, margin: '0 auto', padding: 'var(--space-8) var(--space-4)' }}>
        {children}
      </main>
    </div>
  );
}

// ─── Route Guards ─────────────────────────────────────────────────────────────
import { Navigate } from 'react-router-dom';
import { useAuth as _useAuth } from '@/store/AuthContext';

export function RequireAuth({ children }: { children: ReactNode }) {
  const { isAuthenticated } = _useAuth();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

export function RequireAdmin({ children }: { children: ReactNode }) {
  const { isAuthenticated, isAdmin } = _useAuth();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (!isAdmin) return <Navigate to="/dashboard" replace />;
  return <>{children}</>;
}

export function PageHeader({ title, subtitle, action }: { title: string; subtitle?: string; action?: ReactNode }) {
  return (
    <div style={{ marginBottom: 'var(--space-6)', display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 'var(--space-3)' }}>
      <div>
        <h1 style={{ fontSize: 'var(--text-2xl)', fontFamily: 'var(--font-display)', marginBottom: subtitle ? 4 : 0 }}>{title}</h1>
        {subtitle && <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-secondary)' }}>{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}
