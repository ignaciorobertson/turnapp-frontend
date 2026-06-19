// ─── Settings ─────────────────────────────────────────────────────────────────
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { businessService, schedulesService } from '@/services';
import { Button, Input, Card, Alert, Spinner } from '@/components/ui';
import { PageHeader } from '@/components/layout';
import { messagesService } from '@/services';
import { format, parseISO } from 'date-fns';
import { Mail, MailOpen } from 'lucide-react';

const DAY_NAMES = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];

export function AdminSettings() {
  const qc = useQueryClient();

  const { data: business, isLoading: loadingBusiness } = useQuery({
    queryKey: ['business'],
    queryFn: businessService.get,
  });

  const { data: schedules = [], isLoading: loadingSchedules } = useQuery({
    queryKey: ['schedules'],
    queryFn: schedulesService.getAll,
  });

  const businessMutation = useMutation({
    mutationFn: businessService.update,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['business'] }),
  });

  const scheduleMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => schedulesService.update(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['schedules'] }),
  });

  const { register, handleSubmit, formState: { isSubmitting } } = useForm({
    values: business ?? undefined,
  });

  const onSubmitBusiness = (data: any) => businessMutation.mutate(data);

  if (loadingBusiness || loadingSchedules) return <div style={{ display: 'flex', justifyContent: 'center', padding: 'var(--space-10)' }}><Spinner /></div>;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-8)' }}>
      <PageHeader title="Configuración" subtitle="Datos del negocio y horarios de atención" />

      {/* Datos del negocio */}
      <Card style={{ padding: 'var(--space-6)' }}>
        <h2 style={{ fontSize: 'var(--text-md)', fontFamily: 'var(--font-display)', marginBottom: 'var(--space-5)' }}>Datos del negocio</h2>
        <form onSubmit={handleSubmit(onSubmitBusiness)} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
          {businessMutation.isSuccess && <Alert type="success" message="Cambios guardados correctamente" />}
          {businessMutation.isError && <Alert type="error" message="Error al guardar cambios" />}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-4)' }}>
            <Input label="Nombre del negocio" {...register('name')} />
            <Input label="Email de contacto" type="email" {...register('email')} />
            <Input label="Teléfono" {...register('phone')} />
            <Input label="Dirección" {...register('address')} />
          </div>
          <div style={{ maxWidth: 220 }}>
            <label style={{ fontSize: 'var(--text-sm)', fontWeight: 500, color: 'var(--color-text-secondary)', display: 'block', marginBottom: 'var(--space-1)' }}>
              Duración de turnos (minutos)
            </label>
            <select
              {...register('appointmentDurationMinutes', { valueAsNumber: true })}
              style={{ height: 38, padding: '0 12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', background: 'var(--color-surface)', fontSize: 'var(--text-sm)', width: '100%', outline: 'none' }}
            >
              {[15, 20, 30, 45, 60, 90].map(m => <option key={m} value={m}>{m} minutos</option>)}
            </select>
          </div>
          <div>
            <Button type="submit" loading={isSubmitting}>Guardar cambios</Button>
          </div>
        </form>
      </Card>

      {/* Horarios de atención */}
      <Card style={{ padding: 'var(--space-6)' }}>
        <h2 style={{ fontSize: 'var(--text-md)', fontFamily: 'var(--font-display)', marginBottom: 'var(--space-5)' }}>Horarios de atención</h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
          {schedules.map(s => (
            <div key={s.id} style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)', padding: 'var(--space-3) var(--space-4)', background: s.isActive ? 'var(--color-surface)' : 'var(--color-surface-2)', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', opacity: s.isActive ? 1 : 0.6 }}>
              <div style={{ minWidth: 100 }}>
                <p style={{ fontSize: 'var(--text-sm)', fontWeight: 600 }}>{DAY_NAMES[s.dayOfWeek]}</p>
              </div>
              <input type="time" defaultValue={s.openTime}
                onBlur={e => scheduleMutation.mutate({ id: s.id, data: { openTime: e.target.value } })}
                disabled={!s.isActive}
                style={{ height: 34, padding: '0 10px', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', background: 'var(--color-surface)', fontSize: 'var(--text-sm)', outline: 'none' }}
              />
              <span style={{ color: 'var(--color-text-tertiary)', fontSize: 'var(--text-sm)' }}>a</span>
              <input type="time" defaultValue={s.closeTime}
                onBlur={e => scheduleMutation.mutate({ id: s.id, data: { closeTime: e.target.value } })}
                disabled={!s.isActive}
                style={{ height: 34, padding: '0 10px', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', background: 'var(--color-surface)', fontSize: 'var(--text-sm)', outline: 'none' }}
              />
              <label style={{ display: 'flex', alignItems: 'center', gap: 6, marginLeft: 'auto', cursor: 'pointer', fontSize: 'var(--text-sm)', color: 'var(--color-text-secondary)' }}>
                <input type="checkbox" defaultChecked={s.isActive}
                  onChange={e => scheduleMutation.mutate({ id: s.id, data: { isActive: e.target.checked } })}
                />
                Activo
              </label>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

// ─── Messages ─────────────────────────────────────────────────────────────────
export function AdminMessages() {
  const qc = useQueryClient();
  const [selected, setSelected] = (typeof useState !== 'undefined' ? useState : (v: any) => [v, () => {}])<any>(null);

  const { useState: _useState } = require('react');
  const [sel, setSel] = _useState<any>(null);

  const { data: messages = [], isLoading } = useQuery({
    queryKey: ['messages'],
    queryFn: messagesService.getAll,
  });

  const readMutation = useMutation({
    mutationFn: (id: string) => messagesService.markAsRead(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['messages'] }),
  });

  const handleOpen = (msg: any) => {
    setSel(msg);
    if (!msg.isRead) readMutation.mutate(msg.id);
  };

  const unread = messages.filter((m: any) => !m.isRead).length;

  return (
    <div>
      <PageHeader title="Mensajes" subtitle={unread > 0 ? `${unread} sin leer` : 'Todos leídos'} />
      <div style={{ display: 'grid', gridTemplateColumns: sel ? '1fr 1fr' : '1fr', gap: 'var(--space-4)' }}>
        <Card>
          {isLoading ? (
            <div style={{ padding: 'var(--space-10)', display: 'flex', justifyContent: 'center' }}><Spinner /></div>
          ) : messages.length === 0 ? (
            <div style={{ padding: 'var(--space-10)', textAlign: 'center', color: 'var(--color-text-tertiary)' }}>No hay mensajes</div>
          ) : (
            <div>
              {messages.map((m: any) => (
                <div key={m.id} onClick={() => handleOpen(m)}
                  style={{ padding: 'var(--space-4) var(--space-5)', borderBottom: '1px solid var(--color-border)', cursor: 'pointer', background: sel?.id === m.id ? 'var(--color-accent-light)' : 'transparent', display: 'flex', gap: 'var(--space-3)', alignItems: 'flex-start' }}>
                  <div style={{ marginTop: 2, color: m.isRead ? 'var(--color-text-tertiary)' : 'var(--color-accent)' }}>
                    {m.isRead ? <MailOpen size={16} /> : <Mail size={16} />}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 2 }}>
                      <p style={{ fontSize: 'var(--text-sm)', fontWeight: m.isRead ? 400 : 700 }}>{m.user?.firstName} {m.user?.lastName}</p>
                      <p style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-tertiary)' }}>{format(parseISO(m.createdAt), 'dd/MM HH:mm')}</p>
                    </div>
                    <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-secondary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{m.subject}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        {sel && (
          <Card style={{ padding: 'var(--space-6)', alignSelf: 'start' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 'var(--space-4)' }}>
              <h3 style={{ fontSize: 'var(--text-md)', fontFamily: 'var(--font-display)' }}>{sel.subject}</h3>
              <button onClick={() => setSel(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-text-tertiary)' }}>✕</button>
            </div>
            <p style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-tertiary)', marginBottom: 'var(--space-4)' }}>
              De: {sel.user?.firstName} {sel.user?.lastName} ({sel.user?.email}) — {format(parseISO(sel.createdAt), "dd/MM/yyyy 'a las' HH:mm")}
            </p>
            <p style={{ fontSize: 'var(--text-sm)', lineHeight: 1.7, whiteSpace: 'pre-wrap' }}>{sel.body}</p>
          </Card>
        )}
      </div>
    </div>
  );
}
