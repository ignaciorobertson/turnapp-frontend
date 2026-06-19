import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { format, parseISO, isFuture } from 'date-fns';
import { es } from 'date-fns/locale';
import { Calendar, Clock, PlusCircle, Send } from 'lucide-react';
import { appointmentsService, profileService, messagesService } from '@/services';
import { Button, Card, StatusBadge, Modal, Alert, Input, Textarea, Spinner, EmptyState } from '@/components/ui';
import { PageHeader } from '@/components/layout';
import { useAuth } from '@/store/AuthContext';
import type { Appointment } from '@/types';

// ─── Dashboard Usuario ────────────────────────────────────────────────────────
export function UserDashboard() {
  const { user } = useAuth();
  const [showBook, setShowBook] = useState(false);

  const { data: appointments = [] } = useQuery({
    queryKey: ['my-appointments'],
    queryFn: () => appointmentsService.getAll({ status: 'confirmed' }),
  });

  const upcoming = appointments
    .filter(a => isFuture(parseISO(a.startTime)))
    .slice(0, 3);

  return (
    <div>
      <PageHeader
        title={`Hola, ${user?.firstName} 👋`}
        subtitle="Administrá tus turnos desde acá"
        action={
          <Button onClick={() => setShowBook(true)}>
            <PlusCircle size={16} /> Reservar turno
          </Button>
        }
      />

      {upcoming.length === 0 ? (
        <Card style={{ padding: 'var(--space-10)', textAlign: 'center' }}>
          <Calendar size={36} style={{ margin: '0 auto var(--space-4)', color: 'var(--color-text-tertiary)' }} />
          <p style={{ fontWeight: 600, marginBottom: 'var(--space-2)' }}>No tenés turnos próximos</p>
          <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-secondary)', marginBottom: 'var(--space-5)' }}>
            Reservá un turno para comenzar
          </p>
          <Button onClick={() => setShowBook(true)}>Reservar ahora</Button>
        </Card>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
          <h2 style={{ fontSize: 'var(--text-md)', fontFamily: 'var(--font-display)' }}>Próximos turnos</h2>
          {upcoming.map(a => (
            <AppointmentCard key={a.id} appointment={a} />
          ))}
        </div>
      )}

      <BookingModal open={showBook} onClose={() => setShowBook(false)} />
    </div>
  );
}

// ─── Mis Turnos ───────────────────────────────────────────────────────────────
export function UserAppointments() {
  const [showBook, setShowBook] = useState(false);
  const [filter, setFilter] = useState<string>('all');

  const { data: appointments = [], isLoading } = useQuery({
    queryKey: ['my-appointments', filter],
    queryFn: () => appointmentsService.getAll(filter !== 'all' ? { status: filter } : {}),
  });

  const FILTERS = [
    { value: 'all',       label: 'Todos'      },
    { value: 'confirmed', label: 'Confirmados' },
    { value: 'cancelled', label: 'Cancelados'  },
    { value: 'completed', label: 'Completados' },
  ];

  return (
    <div>
      <PageHeader
        title="Mis Turnos"
        subtitle="Historial completo de tus reservas"
        action={<Button onClick={() => setShowBook(true)}><PlusCircle size={16} /> Nuevo turno</Button>}
      />

      <div style={{ display: 'flex', gap: 'var(--space-2)', marginBottom: 'var(--space-5)', flexWrap: 'wrap' }}>
        {FILTERS.map(f => (
          <button key={f.value} onClick={() => setFilter(f.value)}
            style={{ padding: '5px 14px', borderRadius: 'var(--radius-full)', border: '1.5px solid', borderColor: filter === f.value ? 'var(--color-accent)' : 'var(--color-border)', background: filter === f.value ? 'var(--color-accent-light)' : 'var(--color-surface)', color: filter === f.value ? 'var(--color-accent)' : 'var(--color-text-secondary)', fontSize: 'var(--text-sm)', fontWeight: filter === f.value ? 600 : 400, cursor: 'pointer' }}>
            {f.label}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: 'var(--space-10)' }}><Spinner /></div>
      ) : appointments.length === 0 ? (
        <EmptyState icon={<Calendar size={32} />} title="No hay turnos" description="Reservá un turno para que aparezca acá" action={<Button onClick={() => setShowBook(true)}>Reservar ahora</Button>} />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
          {appointments.map(a => <AppointmentCard key={a.id} appointment={a} />)}
        </div>
      )}

      <BookingModal open={showBook} onClose={() => setShowBook(false)} />
    </div>
  );
}

// ─── Card de turno ────────────────────────────────────────────────────────────
function AppointmentCard({ appointment: a }: { appointment: Appointment }) {
  const qc = useQueryClient();
  const [showReschedule, setShowReschedule] = useState(false);
  const canModify = a.status === 'confirmed' && isFuture(parseISO(a.startTime));

  const cancelMutation = useMutation({
    mutationFn: () => appointmentsService.cancel(a.id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['my-appointments'] }),
  });

  return (
    <Card style={{ padding: 'var(--space-4) var(--space-5)' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 'var(--space-3)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)' }}>
          <div style={{ width: 44, height: 44, borderRadius: 'var(--radius-md)', background: 'var(--color-accent-light)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
            <p style={{ fontSize: 'var(--text-xs)', color: 'var(--color-accent)', fontWeight: 700, lineHeight: 1 }}>
              {format(parseISO(a.startTime), 'MMM', { locale: es }).toUpperCase()}
            </p>
            <p style={{ fontSize: 'var(--text-md)', color: 'var(--color-accent)', fontWeight: 700, lineHeight: 1 }}>
              {format(parseISO(a.startTime), 'd')}
            </p>
          </div>
          <div>
            <p style={{ fontWeight: 600, fontSize: 'var(--text-sm)' }}>
              {format(parseISO(a.startTime), "EEEE d 'de' MMMM", { locale: es })}
            </p>
            <p style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-secondary)', display: 'flex', alignItems: 'center', gap: 4 }}>
              <Clock size={12} /> {format(parseISO(a.startTime), 'HH:mm')} — {format(parseISO(a.endTime), 'HH:mm')}
            </p>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
          <StatusBadge status={a.status} />
          {canModify && (
            <>
              <Button variant="secondary" size="sm" onClick={() => setShowReschedule(true)}>Reprogramar</Button>
              <Button variant="danger" size="sm" onClick={() => cancelMutation.mutate()} loading={cancelMutation.isPending}>Cancelar</Button>
            </>
          )}
        </div>
      </div>
      <RescheduleModal open={showReschedule} onClose={() => setShowReschedule(false)} appointmentId={a.id} />
    </Card>
  );
}

// ─── Modal reservar turno ─────────────────────────────────────────────────────
function BookingModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const qc = useQueryClient();
  const [date, setDate] = useState('');
  const [slot, setSlot] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');

  const { data: slots = [], isLoading: loadingSlots } = useQuery({
    queryKey: ['slots', date],
    queryFn: () => appointmentsService.getAvailableSlots(date),
    enabled: !!date,
  });

  const createMutation = useMutation({
    mutationFn: () => appointmentsService.create({ startTime: slot, notes }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['my-appointments'] }); onClose(); setDate(''); setSlot(''); setNotes(''); },
    onError: (e: any) => setError(e.response?.data?.message || 'Error al reservar'),
  });

  const today = format(new Date(), 'yyyy-MM-dd');

  return (
    <Modal open={open} onClose={onClose} title="Reservar turno">
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
        {error && <Alert type="error" message={error} />}

        <div>
          <label style={{ fontSize: 'var(--text-sm)', fontWeight: 500, color: 'var(--color-text-secondary)', display: 'block', marginBottom: 'var(--space-1)' }}>Fecha</label>
          <input type="date" min={today} value={date} onChange={e => { setDate(e.target.value); setSlot(''); }}
            style={{ height: 38, padding: '0 12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', background: 'var(--color-surface)', fontSize: 'var(--text-sm)', width: '100%', outline: 'none' }} />
        </div>

        {date && (
          loadingSlots ? (
            <div style={{ display: 'flex', justifyContent: 'center' }}><Spinner /></div>
          ) : slots.length === 0 ? (
            <Alert type="info" message="No hay horarios disponibles para este día" />
          ) : (
            <div>
              <label style={{ fontSize: 'var(--text-sm)', fontWeight: 500, color: 'var(--color-text-secondary)', display: 'block', marginBottom: 'var(--space-2)' }}>Horario disponible</label>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-2)' }}>
                {slots.map(s => (
                  <button key={s} onClick={() => setSlot(s)}
                    style={{ padding: '6px 14px', borderRadius: 'var(--radius-md)', border: `1.5px solid ${slot === s ? 'var(--color-accent)' : 'var(--color-border)'}`, background: slot === s ? 'var(--color-accent-light)' : 'var(--color-surface)', color: slot === s ? 'var(--color-accent)' : 'var(--color-text-primary)', fontSize: 'var(--text-sm)', fontWeight: slot === s ? 600 : 400, cursor: 'pointer' }}>
                    {format(parseISO(s), 'HH:mm')}
                  </button>
                ))}
              </div>
            </div>
          )
        )}

        {slot && (
          <div>
            <label style={{ fontSize: 'var(--text-sm)', fontWeight: 500, color: 'var(--color-text-secondary)', display: 'block', marginBottom: 'var(--space-1)' }}>Notas (opcional)</label>
            <textarea value={notes} onChange={e => setNotes(e.target.value)} placeholder="Motivo de la consulta, observaciones..."
              style={{ width: '100%', padding: '8px 12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', fontSize: 'var(--text-sm)', fontFamily: 'inherit', resize: 'vertical', minHeight: 80, outline: 'none' }} />
          </div>
        )}

        <div style={{ display: 'flex', gap: 'var(--space-3)', justifyContent: 'flex-end' }}>
          <Button variant="secondary" onClick={onClose}>Cancelar</Button>
          <Button onClick={() => createMutation.mutate()} loading={createMutation.isPending} disabled={!slot}>
            Confirmar reserva
          </Button>
        </div>
      </div>
    </Modal>
  );
}

// ─── Modal reprogramar ────────────────────────────────────────────────────────
function RescheduleModal({ open, onClose, appointmentId }: { open: boolean; onClose: () => void; appointmentId: string }) {
  const qc = useQueryClient();
  const [date, setDate] = useState('');
  const [slot, setSlot] = useState('');
  const [error, setError] = useState('');

  const { data: slots = [] } = useQuery({
    queryKey: ['slots', date],
    queryFn: () => appointmentsService.getAvailableSlots(date),
    enabled: !!date,
  });

  const rescheduleMutation = useMutation({
    mutationFn: () => appointmentsService.reschedule(appointmentId, slot),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['my-appointments'] }); onClose(); },
    onError: (e: any) => setError(e.response?.data?.message || 'Error al reprogramar'),
  });

  return (
    <Modal open={open} onClose={onClose} title="Reprogramar turno">
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
        {error && <Alert type="error" message={error} />}
        <div>
          <label style={{ fontSize: 'var(--text-sm)', fontWeight: 500, color: 'var(--color-text-secondary)', display: 'block', marginBottom: 'var(--space-1)' }}>Nueva fecha</label>
          <input type="date" min={format(new Date(), 'yyyy-MM-dd')} value={date} onChange={e => { setDate(e.target.value); setSlot(''); }}
            style={{ height: 38, padding: '0 12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', background: 'var(--color-surface)', fontSize: 'var(--text-sm)', width: '100%', outline: 'none' }} />
        </div>
        {date && slots.length > 0 && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-2)' }}>
            {slots.map(s => (
              <button key={s} onClick={() => setSlot(s)}
                style={{ padding: '6px 14px', borderRadius: 'var(--radius-md)', border: `1.5px solid ${slot === s ? 'var(--color-accent)' : 'var(--color-border)'}`, background: slot === s ? 'var(--color-accent-light)' : 'var(--color-surface)', color: slot === s ? 'var(--color-accent)' : 'var(--color-text-primary)', fontSize: 'var(--text-sm)', fontWeight: slot === s ? 600 : 400, cursor: 'pointer' }}>
                {format(parseISO(s), 'HH:mm')}
              </button>
            ))}
          </div>
        )}
        <div style={{ display: 'flex', gap: 'var(--space-3)', justifyContent: 'flex-end' }}>
          <Button variant="secondary" onClick={onClose}>Cancelar</Button>
          <Button onClick={() => rescheduleMutation.mutate()} loading={rescheduleMutation.isPending} disabled={!slot}>Confirmar</Button>
        </div>
      </div>
    </Modal>
  );
}

// ─── Perfil ───────────────────────────────────────────────────────────────────
const profileSchema = z.object({
  firstName: z.string().min(2),
  lastName:  z.string().min(2),
  phone:     z.string().optional(),
});

const passwordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword:     z.string().min(8).regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/),
});

export function UserProfile() {
  const { data: profile, isLoading } = useQuery({ queryKey: ['profile'], queryFn: profileService.get });
  const qc = useQueryClient();

  const profileMutation = useMutation({
    mutationFn: profileService.update,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['profile'] }),
  });

  const passwordMutation = useMutation({
    mutationFn: ({ currentPassword, newPassword }: any) => profileService.changePassword(currentPassword, newPassword),
  });

  const { register: regProfile, handleSubmit: submitProfile, formState: { errors: eP, isSubmitting: subP } } = useForm({ resolver: zodResolver(profileSchema), values: profile });
  const { register: regPass, handleSubmit: submitPass, reset: resetPass, formState: { errors: ePas, isSubmitting: subPas } } = useForm({ resolver: zodResolver(passwordSchema) });

  if (isLoading) return <div style={{ display: 'flex', justifyContent: 'center', padding: 'var(--space-10)' }}><Spinner /></div>;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
      <PageHeader title="Mi perfil" subtitle="Editá tus datos personales" />

      <Card style={{ padding: 'var(--space-6)' }}>
        <h2 style={{ fontSize: 'var(--text-md)', fontFamily: 'var(--font-display)', marginBottom: 'var(--space-5)' }}>Datos personales</h2>
        <form onSubmit={submitProfile(d => profileMutation.mutate(d))} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
          {profileMutation.isSuccess && <Alert type="success" message="Perfil actualizado correctamente" />}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-3)' }}>
            <Input label="Nombre" error={eP.firstName?.message} {...regProfile('firstName')} />
            <Input label="Apellido" error={eP.lastName?.message} {...regProfile('lastName')} />
          </div>
          <Input label="Teléfono" {...regProfile('phone')} />
          <div><Button type="submit" loading={subP}>Guardar cambios</Button></div>
        </form>
      </Card>

      <Card style={{ padding: 'var(--space-6)' }}>
        <h2 style={{ fontSize: 'var(--text-md)', fontFamily: 'var(--font-display)', marginBottom: 'var(--space-5)' }}>Cambiar contraseña</h2>
        <form onSubmit={submitPass(async d => { await passwordMutation.mutateAsync(d); resetPass(); })} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
          {passwordMutation.isSuccess && <Alert type="success" message="Contraseña actualizada" />}
          {passwordMutation.isError && <Alert type="error" message="La contraseña actual es incorrecta" />}
          <Input label="Contraseña actual" type="password" error={ePas.currentPassword?.message} {...regPass('currentPassword')} />
          <Input label="Nueva contraseña" type="password" hint="Mayúscula, minúscula y número" error={ePas.newPassword?.message} {...regPass('newPassword')} />
          <div><Button type="submit" loading={subPas}>Cambiar contraseña</Button></div>
        </form>
      </Card>
    </div>
  );
}

// ─── Contacto ─────────────────────────────────────────────────────────────────
const contactSchema = z.object({
  subject: z.string().min(3, 'Mínimo 3 caracteres'),
  body:    z.string().min(10, 'Mínimo 10 caracteres'),
});

export function UserContact() {
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm({ resolver: zodResolver(contactSchema) });
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  const onSubmit = async (data: z.infer<typeof contactSchema>) => {
    try {
      setError('');
      await messagesService.send(data);
      setSent(true);
      reset();
    } catch { setError('Error al enviar el mensaje'); }
  };

  return (
    <div>
      <PageHeader title="Contacto" subtitle="Enviá un mensaje al equipo" />
      <Card style={{ padding: 'var(--space-6)', maxWidth: 560 }}>
        {sent ? (
          <Alert type="success" message="Mensaje enviado correctamente. Te responderemos a la brevedad." />
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
            {error && <Alert type="error" message={error} />}
            <Input label="Asunto" placeholder="¿En qué podemos ayudarte?" error={errors.subject?.message} {...register('subject')} />
            <Textarea label="Mensaje" placeholder="Escribí tu consulta acá..." error={errors.body?.message} {...register('body')} />
            <Button type="submit" loading={isSubmitting}>
              <Send size={15} /> Enviar mensaje
            </Button>
          </form>
        )}
      </Card>
    </div>
  );
}
