import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { Trash2, Eye, FileDown } from 'lucide-react';
import { contractApi } from '../../api/contractApi';
import { useUiStore } from '../../store/uiStore';
import { useTranslation } from '../../i18n/useTranslation';
import Card from '../../components/ui/Card';
import Table from '../../components/ui/Table';
import StatusBadge from '../../components/ui/StatusBadge';
import Button from '../../components/ui/Button';
import Modal from '../../components/ui/Modal';
import { TableSkeleton } from '../../components/ui/LoadingSkeleton';

export default function ArchivedContracts() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { showToast } = useUiStore();
  const { t } = useTranslation();
  const [deleteAllOpen, setDeleteAllOpen] = useState(false);

  const { data: contracts, isLoading } = useQuery({
    queryKey: ['contracts', 'ARCHIVED'],
    queryFn: () => contractApi.getByStatus('ARCHIVED'),
  });

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ['contracts'] });
    queryClient.invalidateQueries({ queryKey: ['contracts-search'] });
    queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] });
  };

  const deleteOneMutation = useMutation({
    mutationFn: contractApi.deleteArchived,
    onSuccess: () => {
      invalidate();
      showToast(t('archivedContracts.deleted'));
    },
    onError: () => showToast(t('archivedContracts.deleteFailed'), 'warning'),
  });

  const deleteAllMutation = useMutation({
    mutationFn: contractApi.deleteAllArchived,
    onSuccess: (result) => {
      invalidate();
      setDeleteAllOpen(false);
      const count = result?.count ?? 0;
      showToast(
        count > 0 ? t('archivedContracts.allDeleted', { count }) : t('archivedContracts.noneToDelete')
      );
    },
    onError: () => showToast(t('archivedContracts.deleteFailed'), 'warning'),
  });

  const handleDownloadPdf = async (row, e) => {
    e?.stopPropagation();
    try {
      await contractApi.downloadPdf(row.id, row.id);
      showToast(t('contractDetails.pdfDownloadStarted'));
    } catch {
      showToast(t('contractDetails.pdfDownloadFailed'), 'warning');
    }
  };

  const handleDeleteOne = (id, e) => {
    e?.stopPropagation();
    if (window.confirm(t('archivedContracts.confirmDeleteOne'))) {
      deleteOneMutation.mutate(id);
    }
  };

  const columns = [
    { key: 'id', header: t('dashboard.contractId') },
    { key: 'client', header: t('dashboard.client') },
    { key: 'projectTitle', header: t('dashboard.project') },
    { key: 'price', header: t('verifiedContracts.price'), render: (row) => `$${row.price?.toLocaleString()}` },
    { key: 'updatedAt', header: t('archivedContracts.archivedDate') },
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
          <Button
            variant="ghost"
            size="sm"
            onClick={(e) => { e.stopPropagation(); navigate(`/contracts/${row.id}`); }}
            title={t('common.open')}
          >
            <Eye size={14} />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={(e) => handleDownloadPdf(row, e)}
            title={t('contractDetails.downloadPdf')}
          >
            <FileDown size={14} />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={(e) => handleDeleteOne(row.id, e)}
            loading={deleteOneMutation.isPending}
            title={t('common.delete')}
          >
            <Trash2 size={14} className="text-red-400" />
          </Button>
        </div>
      ),
    },
  ];

  const hasArchived = (contracts?.length ?? 0) > 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">{t('archivedContracts.title')}</h1>
          <p className="text-sm text-text-muted mt-1">{t('archivedContracts.subtitle')}</p>
        </div>
        {hasArchived && (
          <Button variant="danger" onClick={() => setDeleteAllOpen(true)}>
            <Trash2 size={16} /> {t('archivedContracts.deleteAll')}
          </Button>
        )}
      </div>

      <Card>
        {isLoading ? (
          <TableSkeleton rows={3} cols={7} />
        ) : (
          <Table
            columns={columns}
            data={contracts}
            onRowClick={(row) => navigate(`/contracts/${row.id}`)}
            emptyMessage={t('archivedContracts.noArchived')}
          />
        )}
      </Card>

      <Modal
        open={deleteAllOpen}
        onClose={() => setDeleteAllOpen(false)}
        title={t('archivedContracts.deleteAllTitle')}
      >
        <p className="text-sm text-slate-300 mb-6">{t('archivedContracts.confirmDeleteAll')}</p>
        <div className="flex justify-end gap-3">
          <Button variant="secondary" onClick={() => setDeleteAllOpen(false)}>{t('common.cancel')}</Button>
          <Button
            variant="danger"
            loading={deleteAllMutation.isPending}
            onClick={() => deleteAllMutation.mutate()}
          >
            {t('archivedContracts.deleteAllConfirm')}
          </Button>
        </div>
      </Modal>
    </div>
  );
}
