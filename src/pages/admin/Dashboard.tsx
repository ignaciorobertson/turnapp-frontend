import { useQuery } from '@tanstack/react-query';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { Calendar, Users, CheckCircle, XCircle, MessageSquare, Clock } from 'lucide-react';
import { appointmentsService, messagesService, usersService } from '@/services';
import { Card, StatusBadge, Spinner, EmptyState } from '@/components/ui';
import { PageHeader } from '@/components/layout';
import { Link } from 'react-router-dom';
import type { Appointment } from '@/types';

function StatCard({ label, value, icon, color, to }: { label: string; value: number | string; icon: React.ReactNode; color: string; to?: string }) {
  const content = (
    <Card style={{ padding: 'var(--space-5)', display: 'flex', alignItems: 'center', gap: 'var(--space-4)' }}>
      <div style={{ width: 44, height: 44, borderRadius: 'var(--radius-md)', background: color, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
        {icon}
      </div>
      <div>
        <p style={{ fontSize: 'var(--text-2xl)', fontFamily: 'var(--font-display)', fontWeight: 700, lineHeight: 1 }}>{value}</p>
        <p style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-secondary)', marginTop: 3 }}>{label}</p>
      </div>
    </Card>
  );
  if (to) return <Link to={to} style={{ textDecoration: 'none', display: 'block' }}>{content}</Link>;
  return content;
}

export function AdminDashboard() {
  const today = format(new Date(), 'yyyy-MM-dd');

  const { data: todayAppointments = [], isLoading } = useQuery({
    queryKey: ['appointments', today],
    queryFn: () => appointmentsService.getAll({ date: today }),
  });

  const { data: messages = [] } = useQuery({
    queryKey: ['messages'],
    queryFn: messagesService.getAll,
  });

  const { data: users = [] } = useQuery({
    queryKey: ['users'],
    queryFn: () => usersService.getAll(),
  });

  const confirmed  = todayAppointments.filter(a => a.status === 'confirmed').length;
  const cancelled  = todayAppointments.filter(a => a.status === 'cancelled').length;
  const unread     = messages.filter(m => !m.isRead).length;

  const upcoming = todayAppointments
    .filter(a => a.status === 'confirmed' && new Date(a.startTime) > new Date())
    .slice(0, 5);

  return (
    <div>
      <PageHeader
        title={`Buenos días 👋`}
        subtitle={format(new Date(), "EEEE d 'de' MMMM", { locale: es })}
      />

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 'var(--space-4)', marginBottom: 'var(--space-8)' }}>
        <StatCard label="Turnos hoy" value={todayAppointments.length} icon={<Calendar size={20} color="white" />} color="var(--color-accent)" to="/admin/calendar" />
        <StatCard label="Confirmados" value={confirmed} icon={<CheckCircle size={20} color="white" />} color="var(--color-success)" />
        <StatCard label="Cancelados" value={cancelled} icon={<XCircle size={20} color="white" />} color="var(--color-danger)" />
        <StatCard label="Mensajes nuevos" value={unread} icon={<MessageSquare size={20} color="white" />} color="var(--color-warning)" to="/admin/messages" />
        <StatCard label="Usuarios activos" value={users.filter(u => u.isActive).length} icon={<Users size={20} color="white" />} color="#8B5CF6" to="/admin/users" />
      </div>

      {/* Próximos turnos del día */}
      <Card>
        <div style={{ padding: 'var(--space-5)', borderBottom: '1px solid var(--color-border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <h2 style={{ fontSize: 'var(--text-md)', fontFamily: 'var(--font-display)' }}>Próximos turnos hoy</h2>
          <Link to="/admin/calendar" style={{ fontSize: 'var(--text-sm)', color: 'var(--color-accent)' }}>Ver calendario →</Link>
        </div>
        {isLoading ? (
          <div style={{ padding: 'var(--space-8)', display: 'flex', justifyContent: 'center' }}><Spinner /></div>
        ) : upcoming.length === 0 ? (
          <EmptyState icon={<Clock size={32} />} title="No hay turnos próximos hoy" />
        ) : (
          <div>
            {upcoming.map((a: Appointment) => (
              <div key={a.id} style={{ padding: 'var(--space-4) var(--space-5)', borderBottom: '1px solid var(--color-border)', display: 'flex', alignItems: 'center', gap: 'var(--space-4)' }}>
                <div style={{ minWidth: 56, textAlign: 'center' }}>
                  <p style={{ fontSize: 'var(--text-lg)', fontWeight: 700, fontFamily: 'var(--font-display)', color: 'var(--color-accent)' }}>
                    {format(new Date(a.startTime), 'HH:mm')}
                  </p>
                </div>
                <div style={{ flex: 1 }}>
                  <p style={{ fontWeight: 600, fontSize: 'var(--text-sm)' }}>
                    {a.user?.firstName} {a.user?.lastName}
                  </p>
                  <p style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-tertiary)' }}>{a.user?.email}</p>
                </div>
                <StatusBadge status={a.status} />
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
