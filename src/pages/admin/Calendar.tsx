import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { format, addDays, startOfWeek, isSameDay, parseISO } from 'date-fns';
import { es } from 'date-fns/locale';
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { appointmentsService, usersService } from '@/services';
import { Button, Card, StatusBadge, Modal, Alert, Spinner } from '@/components/ui';
import { PageHeader } from '@/components/layout';
import type { Appointment } from '@/types';

export function AdminCalendar() {
  const qc = useQueryClient();
  const [weekStart, setWeekStart] = useState(() => startOfWeek(new Date(), { weekStartsOn: 1 }));
  const [selectedAppt, setSelectedAppt] = useState<Appointment | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [createDate, setCreateDate] = useState('');
  const [createSlot, setCreateSlot] = useState('');
  const [createUserId, setCreateUserId] = useState('');
  const [createNotes, setCreateNotes] = useState('');
  const [createError, setCreateError] = useState('');

  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));
  const fromDate = format(weekStart, 'yyyy-MM-dd');
  const toDate   = format(addDays(weekStart, 6), 'yyyy-MM-dd');

  const { data: appointments = [], isLoading } = useQuery({
    queryKey: ['appointments-week', fromDate],
    queryFn: () => appointmentsService.getAll(),
  });

  const { data: users = [] } = useQuery({
    queryKey: ['users'],
    queryFn: () => usersService.getAll(),
  });

  const { data: slots = [] } = useQuery({
    queryKey: ['slots', createDate],
    queryFn: () => appointmentsService.getAvailableSlots(createDate),
    enabled: !!createDate,
  });

  const cancelMutation = useMutation({
    mutationFn: (id: string) => appointmentsService.cancel(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['appointments-week'] }); setSelectedAppt(null); },
  });

  const createMutation = useMutation({
    mutationFn: () => appointmentsService.create({ startTime: createSlot, notes: createNotes, userId: createUserId || undefined }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['appointments-week'] }); setShowCreate(false); resetCreate(); },
    onError: (e: any) => setCreateError(e.response?.data?.message || 'Error al crear turno'),
  });

  const resetCreate = () => { setCreateDate(''); setCreateSlot(''); setCreateUserId(''); setCreateNotes(''); setCreateError(''); };

  const apptsByDay = (day: Date) =>
    appointments.filter(a => isSameDay(parseISO(a.startTime), day))
                .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());

  return (
    <div>
      <PageHeader
        title="Calendario"
        subtitle="Vista semanal de turnos"
        action={
          <Button onClick={() => setShowCreate(true)}>
            <Plus size={16} /> Nuevo turno
          </Button>
        }
      />

      {/* Navegación semana */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)', marginBottom: 'var(--space-5)' }}>
        <Button variant="secondary" size="sm" onClick={() => setWeekStart(d => addDays(d, -7))}><ChevronLeft size={16} /></Button>
        <span style={{ fontSize: 'var(--text-sm)', fontWeight: 600, minWidth: 200, textAlign: 'center' }}>
          {format(weekStart, "d 'de' MMMM", { locale: es })} — {format(addDays(weekStart, 6), "d 'de' MMMM yyyy", { locale: es })}
        </span>
        <Button variant="secondary" size="sm" onClick={() => setWeekStart(d => addDays(d, 7))}><ChevronRight size={16} /></Button>
        <Button variant="ghost" size="sm" onClick={() => setWeekStart(startOfWeek(new Date(), { weekStartsOn: 1 }))}>Hoy</Button>
      </div>

      {/* Grid semanal */}
      {isLoading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: 'var(--space-10)' }}><Spinner /></div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 'var(--space-2)' }}>
          {weekDays.map(day => {
            const dayAppts = apptsByDay(day);
            const isToday = isSameDay(day, new Date());
            return (
              <Card key={day.toISOString()} style={{ padding: 'var(--space-3)', minHeight: 140 }}>
                <div style={{ marginBottom: 'var(--space-2)', textAlign: 'center' }}>
                  <p style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-tertiary)', textTransform: 'uppercase', letterSpacing: 1 }}>
                    {format(day, 'EEE', { locale: es })}
                  </p>
                  <p style={{
                    fontSize: 'var(--text-md)', fontWeight: 700,
                    width: 30, height: 30, borderRadius: '50%',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    margin: '2px auto 0',
                    background: isToday ? 'var(--color-accent)' : 'transparent',
                    color: isToday ? 'white' : 'var(--color-text-primary)',
                  }}>
                    {format(day, 'd')}
                  </p>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                  {dayAppts.map(a => (
                    <button
                      key={a.id}
                      onClick={() => setSelectedAppt(a)}
                      style={{
                        display: 'block', width: '100%', textAlign: 'left',
                        padding: '4px 7px', borderRadius: 'var(--radius-sm)',
                        background: a.status === 'confirmed' ? 'var(--color-accent-light)' : 'var(--color-surface-2)',
                        border: 'none', cursor: 'pointer',
                      }}
                    >
                      <p style={{ fontSize: 10, fontWeight: 700, color: a.status === 'confirmed' ? 'var(--color-accent)' : 'var(--color-text-secondary)' }}>
                        {format(parseISO(a.startTime), 'HH:mm')}
                      </p>
                      <p style={{ fontSize: 10, color: 'var(--color-text-secondary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {a.user?.firstName} {a.user?.lastName}
                      </p>
                    </button>
                  ))}
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Modal detalle de turno */}
      <Modal open={!!selectedAppt} onClose={() => setSelectedAppt(null)} title="Detalle del turno">
        {selectedAppt && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-3)' }}>
              <div><p style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-tertiary)', marginBottom: 2 }}>PACIENTE</p><p style={{ fontSize: 'var(--text-sm)', fontWeight: 600 }}>{selectedAppt.user?.firstName} {selectedAppt.user?.lastName}</p></div>
              <div><p style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-tertiary)', marginBottom: 2 }}>ESTADO</p><StatusBadge status={selectedAppt.status} /></div>
              <div><p style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-tertiary)', marginBottom: 2 }}>FECHA</p><p style={{ fontSize: 'var(--text-sm)' }}>{format(parseISO(selectedAppt.startTime), "dd/MM/yyyy 'a las' HH:mm")}</p></div>
              <div><p style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-tertiary)', marginBottom: 2 }}>EMAIL</p><p style={{ fontSize: 'var(--text-sm)' }}>{selectedAppt.user?.email}</p></div>
            </div>
            {selectedAppt.notes && (
              <div style={{ background: 'var(--color-surface-2)', padding: 'var(--space-3)', borderRadius: 'var(--radius-md)' }}>
                <p style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-tertiary)', marginBottom: 4 }}>NOTAS</p>
                <p style={{ fontSize: 'var(--text-sm)' }}>{selectedAppt.notes}</p>
              </div>
            )}
            {selectedAppt.status === 'confirmed' && (
              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <Button variant="danger" onClick={() => cancelMutation.mutate(selectedAppt.id)} loading={cancelMutation.isPending}>
                  Cancelar turno
                </Button>
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* Modal crear turno */}
      <Modal open={showCreate} onClose={() => { setShowCreate(false); resetCreate(); }} title="Nuevo turno">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
          {createError && <Alert type="error" message={createError} />}

          <div>
            <label style={{ fontSize: 'var(--text-sm)', fontWeight: 500, color: 'var(--color-text-secondary)', display: 'block', marginBottom: 'var(--space-1)' }}>Fecha</label>
            <input type="date" value={createDate} onChange={e => { setCreateDate(e.target.value); setCreateSlot(''); }}
              style={{ height: 38, padding: '0 12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', background: 'var(--color-surface)', fontSize: 'var(--text-sm)', width: '100%', outline: 'none' }} />
          </div>

          {createDate && slots.length > 0 && (
            <div>
              <label style={{ fontSize: 'var(--text-sm)', fontWeight: 500, color: 'var(--color-text-secondary)', display: 'block', marginBottom: 'var(--space-2)' }}>Horario disponible</label>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-2)' }}>
                {slots.map(slot => (
                  <button key={slot} onClick={() => setCreateSlot(slot)}
                    style={{ padding: '5px 12px', borderRadius: 'var(--radius-md)', border: `1.5px solid ${createSlot === slot ? 'var(--color-accent)' : 'var(--color-border)'}`, background: createSlot === slot ? 'var(--color-accent-light)' : 'var(--color-surface)', color: createSlot === slot ? 'var(--color-accent)' : 'var(--color-text-secondary)', fontSize: 'var(--text-sm)', fontWeight: createSlot === slot ? 600 : 400, cursor: 'pointer' }}>
                    {format(parseISO(slot), 'HH:mm')}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div>
            <label style={{ fontSize: 'var(--text-sm)', fontWeight: 500, color: 'var(--color-text-secondary)', display: 'block', marginBottom: 'var(--space-1)' }}>Usuario</label>
            <select value={createUserId} onChange={e => setCreateUserId(e.target.value)}
              style={{ height: 38, padding: '0 12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', background: 'var(--color-surface)', fontSize: 'var(--text-sm)', width: '100%', outline: 'none' }}>
              <option value="">Seleccioná un usuario</option>
              {users.map(u => <option key={u.id} value={u.id}>{u.firstName} {u.lastName} — {u.email}</option>)}
            </select>
          </div>

          <div style={{ display: 'flex', gap: 'var(--space-3)', justifyContent: 'flex-end' }}>
            <Button variant="secondary" onClick={() => { setShowCreate(false); resetCreate(); }}>Cancelar</Button>
            <Button onClick={() => createMutation.mutate()} loading={createMutation.isPending} disabled={!createSlot || !createUserId}>
              Confirmar turno
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
