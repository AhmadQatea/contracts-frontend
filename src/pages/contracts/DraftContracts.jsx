import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { Eye, Edit, Send, Trash2 } from 'lucide-react';
import { contractApi } from '../../api/mockApi';
import { useUiStore } from '../../store/uiStore';
import { useTranslation } from '../../i18n/useTranslation';
import Card from '../../components/ui/Card';
import Table from '../../components/ui/Table';
import StatusBadge from '../../components/ui/StatusBadge';
import Button from '../../components/ui/Button';
import { TableSkeleton } from '../../components/ui/LoadingSkeleton';

export default function DraftContracts() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { showToast } = useUiStore();
  const { t } = useTranslation();

  const { data: contracts, isLoading } = useQuery({
    queryKey: ['contracts', 'DRAFT'],
    queryFn: () => contractApi.getByStatus('DRAFT'),
  });

  const deleteMutation = useMutation({
    mutationFn: contractApi.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['contracts'] });
      showToast(t('draftContracts.deleted'));
    },
  });

  const sendMutation = useMutation({
    mutationFn: contractApi.submitForVerification,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['contracts'] });
      showToast(t('draftContracts.submittedForVerification'));
    },
  });

  const columns = [
    { key: 'id', header: t('dashboard.contractId') },
    { key: 'client', header: t('dashboard.client') },
    { key: 'projectTitle', header: t('dashboard.project') },
    { key: 'createdAt', header: t('draftContracts.createdDate') },
    {
      key: 'status',
      header: t('dashboard.status'),
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: 'actions',
      header: t('draftContracts.actions'),
      render: (row) => (
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="sm" onClick={() => navigate(`/contracts/${row.id}`)} title={t('common.edit')}>
            <Edit size={14} />
          </Button>
          <Button variant="ghost" size="sm" onClick={() => navigate(`/contracts/${row.id}`)} title={t('common.preview')}>
            <Eye size={14} />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => sendMutation.mutate(row.id)}
            loading={sendMutation.isPending}
            title={t('draftContracts.submitForVerification')}
          >
            <Send size={14} />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => deleteMutation.mutate(row.id)}
            loading={deleteMutation.isPending}
            title={t('common.delete')}
          >
            <Trash2 size={14} className="text-red-400" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">{t('draftContracts.title')}</h1>
          <p className="text-sm text-text-muted mt-1">{t('draftContracts.subtitle')}</p>
        </div>
        <Button onClick={() => navigate('/contracts/create')}>{t('nav.createContract')}</Button>
      </div>

      <Card>
        {isLoading ? (
          <TableSkeleton rows={4} cols={6} />
        ) : (
          <Table columns={columns} data={contracts} emptyMessage={t('draftContracts.noDrafts')} />
        )}
      </Card>
    </div>
  );
}
