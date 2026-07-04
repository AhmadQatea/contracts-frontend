import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { clientApi } from '../../api/clientApi';
import { useUiStore } from '../../store/uiStore';
import { useTranslation } from '../../i18n/useTranslation';
import Card from '../../components/ui/Card';
import Table from '../../components/ui/Table';
import Button from '../../components/ui/Button';
import Modal from '../../components/ui/Modal';
import Input from '../../components/ui/Input';
import { TableSkeleton } from '../../components/ui/LoadingSkeleton';

export default function ClientsList() {
  const queryClient = useQueryClient();
  const { showToast } = useUiStore();
  const { t } = useTranslation();
  const [modal, setModal] = useState({ open: false, client: null });
  const [form, setForm] = useState({ name: '', contactPerson: '', email: '', phone: '', address: '' });

  const { data: clients, isLoading } = useQuery({
    queryKey: ['clients'],
    queryFn: clientApi.getAll,
  });

  const saveMutation = useMutation({
    mutationFn: (data) => (modal.client ? clientApi.update(modal.client.id, data) : clientApi.create(data)),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['clients'] });
      showToast(t('clients.saved'));
      setModal({ open: false, client: null });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: clientApi.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['clients'] });
      showToast(t('clients.deleted'));
    },
  });

  const openCreate = () => {
    setForm({ name: '', contactPerson: '', email: '', phone: '', address: '' });
    setModal({ open: true, client: null });
  };

  const openEdit = (client) => {
    setForm({
      name: client.name,
      contactPerson: client.contactPerson,
      email: client.email,
      phone: client.phone,
      address: client.address,
    });
    setModal({ open: true, client });
  };

  const columns = [
    { key: 'id', header: t('clients.id') },
    { key: 'name', header: t('clients.name') },
    { key: 'contactPerson', header: t('clients.contactPerson') },
    { key: 'email', header: t('clients.email') },
    { key: 'phone', header: t('clients.phone') },
    { key: 'contractsCount', header: t('clients.contractsCount') },
    {
      key: 'actions',
      header: t('draftContracts.actions'),
      render: (row) => (
        <div className="flex gap-1">
          <Button variant="ghost" size="sm" onClick={() => openEdit(row)}><Pencil size={14} /></Button>
          <Button variant="ghost" size="sm" onClick={() => deleteMutation.mutate(row.id)}><Trash2 size={14} className="text-red-400" /></Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">{t('clients.title')}</h1>
          <p className="text-sm text-text-muted mt-1">{t('clients.subtitle')}</p>
        </div>
        <Button onClick={openCreate}><Plus size={16} /> {t('clients.add')}</Button>
      </div>

      <Card>
        {isLoading ? <TableSkeleton rows={4} cols={6} /> : (
          <Table columns={columns} data={clients} emptyMessage={t('clients.empty')} />
        )}
      </Card>

      <Modal open={modal.open} onClose={() => setModal({ open: false, client: null })} title={modal.client ? t('clients.edit') : t('clients.add')}>
        <div className="space-y-4">
          <Input label={t('clients.name')} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <Input label={t('clients.contactPerson')} value={form.contactPerson} onChange={(e) => setForm({ ...form, contactPerson: e.target.value })} />
          <Input label={t('clients.email')} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <Input label={t('clients.phone')} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          <Input label={t('clients.address')} value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
          <div className="flex justify-end gap-3">
            <Button variant="secondary" onClick={() => setModal({ open: false, client: null })}>{t('common.cancel')}</Button>
            <Button onClick={() => saveMutation.mutate(form)} loading={saveMutation.isPending}>{t('common.save')}</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
