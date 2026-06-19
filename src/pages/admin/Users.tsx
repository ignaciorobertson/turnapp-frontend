import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { format } from 'date-fns';
import { Search, UserPlus, UserX, Eye } from 'lucide-react';
import { usersService } from '@/services';
import { Button, Input, Card, Modal, Alert, Spinner, EmptyState } from '@/components/ui';
import { PageHeader } from '@/components/layout';
import type { User } from '@/types';

const createUserSchema = z.object({
  firstName: z.string().min(2),
  lastName:  z.string().min(2),
  email:     z.string().email(),
  phone:     z.string().optional(),
  password:  z.string().min(8).regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/),
});

export function AdminUsers() {
  const qc = useQueryClient();
  const [search, setSearch] = useState('');
  const [showCreate, setShowCreate] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [formError, setFormError] = useState('');

  const { data: users = [], isLoading } = useQuery({
    queryKey: ['users', search],
    queryFn: () => usersService.getAll(search || undefined),
  });

  const { data: userAppointments = [] } = useQuery({
    queryKey: ['user-appointments', selectedUser?.id],
    queryFn: () => usersService.getAppointments(selectedUser!.id),
    enabled: !!selectedUser,
  });

  const createMutation = useMutation({
    mutationFn: usersService.create,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['users'] }); setShowCreate(false); reset(); },
    onError: (e: any) => setFormError(e.response?.data?.message || 'Error al crear usuario'),
  });

  const deactivateMutation = useMutation({
    mutationFn: usersService.deactivate,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['users'] }),
  });

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(createUserSchema),
  });

  const onSubmit = (data: z.infer<typeof createUserSchema>) => {
    setFormError('');
    createMutation.mutate(data as any);
  };

  return (
    <div>
      <PageHeader
        title="Usuarios"
        subtitle="Clientes registrados en el sistema"
        action={
          <Button onClick={() => setShowCreate(true)}>
            <UserPlus size={16} /> Nuevo usuario
          </Button>
        }
      />

      {/* Buscador */}
      <div style={{ position: 'relative', marginBottom: 'var(--space-5)', maxWidth: 360 }}>
        <Search size={15} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-tertiary)' }} />
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Buscar por nombre o email..."
          style={{ width: '100%', height: 38, padding: '0 12px 0 32px', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', background: 'var(--color-surface)', fontSize: 'var(--text-sm)', outline: 'none' }}
        />
      </div>

      {/* Tabla */}
      <Card>
        {isLoading ? (
          <div style={{ padding: 'var(--space-10)', display: 'flex', justifyContent: 'center' }}><Spinner /></div>
        ) : users.length === 0 ? (
          <EmptyState icon={<UserPlus size={32} />} title="No hay usuarios" description="Creá el primero con el botón de arriba" />
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--color-border)', background: 'var(--color-surface-2)' }}>
                  {['Nombre', 'Email', 'Teléfono', 'Desde', 'Estado', 'Acciones'].map(h => (
                    <th key={h} style={{ padding: '10px 16px', textAlign: 'left', fontSize: 'var(--text-xs)', fontWeight: 600, color: 'var(--color-text-secondary)', whiteSpace: 'nowrap' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {users.map((u: User) => (
                  <tr key={u.id} style={{ borderBottom: '1px solid var(--color-border)', opacity: u.isActive ? 1 : 0.5 }}>
                    <td style={{ padding: '12px 16px', fontSize: 'var(--text-sm)', fontWeight: 500 }}>{u.firstName} {u.lastName}</td>
                    <td style={{ padding: '12px 16px', fontSize: 'var(--text-sm)', color: 'var(--color-text-secondary)' }}>{u.email}</td>
                    <td style={{ padding: '12px 16px', fontSize: 'var(--text-sm)', color: 'var(--color-text-secondary)' }}>{u.phone || '—'}</td>
                    <td style={{ padding: '12px 16px', fontSize: 'var(--text-sm)', color: 'var(--color-text-secondary)' }}>{format(new Date(u.createdAt), 'dd/MM/yyyy')}</td>
                    <td style={{ padding: '12px 16px' }}>
                      <span style={{ display: 'inline-flex', alignItems: 'center', padding: '2px 8px', borderRadius: 'var(--radius-full)', fontSize: 'var(--text-xs)', fontWeight: 600, background: u.isActive ? 'var(--status-confirmed-bg)' : 'var(--color-surface-2)', color: u.isActive ? 'var(--status-confirmed-text)' : 'var(--color-text-tertiary)' }}>
                        {u.isActive ? 'Activo' : 'Inactivo'}
                      </span>
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
                        <Button variant="ghost" size="sm" onClick={() => setSelectedUser(u)}>
                          <Eye size={14} />
                        </Button>
                        {u.isActive && (
                          <Button variant="ghost" size="sm" onClick={() => deactivateMutation.mutate(u.id)}>
                            <UserX size={14} />
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Modal crear usuario */}
      <Modal open={showCreate} onClose={() => { setShowCreate(false); setFormError(''); reset(); }} title="Nuevo usuario">
        <form onSubmit={handleSubmit(onSubmit)} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
          {formError && <Alert type="error" message={formError} />}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-3)' }}>
            <Input label="Nombre" error={errors.firstName?.message} {...register('firstName')} />
            <Input label="Apellido" error={errors.lastName?.message} {...register('lastName')} />
          </div>
          <Input label="Email" type="email" error={errors.email?.message} {...register('email')} />
          <Input label="Teléfono" hint="Opcional" {...register('phone')} />
          <Input label="Contraseña" type="password" error={errors.password?.message} hint="Mayúscula, minúscula y número" {...register('password')} />
          <div style={{ display: 'flex', gap: 'var(--space-3)', justifyContent: 'flex-end' }}>
            <Button variant="secondary" type="button" onClick={() => { setShowCreate(false); reset(); }}>Cancelar</Button>
            <Button type="submit" loading={isSubmitting}>Crear usuario</Button>
          </div>
        </form>
      </Modal>

      {/* Modal historial de turnos */}
      <Modal open={!!selectedUser} onClose={() => setSelectedUser(null)} title={`Turnos de ${selectedUser?.firstName || ''}`}>
        {userAppointments.length === 0 ? (
          <EmptyState title="Sin turnos registrados" />
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)', maxHeight: 360, overflowY: 'auto' }}>
            {userAppointments.map(a => (
              <div key={a.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: 'var(--space-3)', background: 'var(--color-surface-2)', borderRadius: 'var(--radius-md)' }}>
                <span style={{ fontSize: 'var(--text-sm)', fontWeight: 500 }}>
                  {format(new Date(a.startTime), 'dd/MM/yyyy HH:mm')}
                </span>
                <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-secondary)', fontWeight: 600 }}>
                  {a.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </Modal>
    </div>
  );
}
