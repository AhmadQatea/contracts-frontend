import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { ExternalLink, Send } from 'lucide-react';
import { contractApi } from '../../api/mockApi';
import { useUiStore } from '../../store/uiStore';
import { useTranslation } from '../../i18n/useTranslation';
import Card from '../../components/ui/Card';
import Table from '../../components/ui/Table';
import StatusBadge from '../../components/ui/StatusBadge';
import Button from '../../components/ui/Button';
import { TableSkeleton } from '../../components/ui/LoadingSkeleton';

export default function VerifiedContracts() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { showToast } = useUiStore();
  const { t } = useTranslation();

  const { data: contracts, isLoading } = useQuery({
    queryKey: ['contracts', 'VERIFIED'],
    queryFn: () => contractApi.getByStatus('VERIFIED'),
  });

  const sendApprovalMutation = useMutation({
    mutationFn: (id) => contractApi.update(id, { approvalSent: true }),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: ['contracts'] });
      showToast(t('verifiedContracts.approvalSent'));
      navigate(`/contracts/${id}/approval`);
    },
  });

  const columns = [
    { key: 'id', header: t('dashboard.contractId') },
    { key: 'client', header: t('dashboard.client') },
    { key: 'projectTitle', header: t('dashboard.project') },
    { key: 'price', header: t('verifiedContracts.price'), render: (row) => `$${row.price?.toLocaleString()}` },
    { key: 'duration', header: t('contractDetails.duration') },
    {
      key: 'status',
      header: t('dashboard.status'),
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: 'actions',
      header: t('draftContracts.actions'),
      render: (row) => (
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" onClick={() => navigate(`/contracts/${row.id}`)}>
            <ExternalLink size={14} /> {t('common.open')}
          </Button>
          <Button
            size="sm"
            onClick={() => sendApprovalMutation.mutate(row.id)}
            loading={sendApprovalMutation.isPending}
          >
            <Send size={14} /> {t('verifiedContracts.sendApproval')}
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">{t('verifiedContracts.title')}</h1>
        <p className="text-sm text-text-muted mt-1">{t('verifiedContracts.subtitle')}</p>
      </div>

      <Card>
        {isLoading ? (
          <TableSkeleton rows={3} cols={7} />
        ) : (
          <Table columns={columns} data={contracts} emptyMessage={t('verifiedContracts.noVerified')} />
        )}
      </Card>
    </div>
  );
}
