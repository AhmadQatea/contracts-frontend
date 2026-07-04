import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { Download, Send, Archive, FileText } from 'lucide-react';
import { contractApi } from '../../api/contractApi';
import { useUiStore } from '../../store/uiStore';
import { useTranslation } from '../../i18n/useTranslation';
import Card from '../../components/ui/Card';
import Table from '../../components/ui/Table';
import StatusBadge from '../../components/ui/StatusBadge';
import Button from '../../components/ui/Button';
import { TableSkeleton } from '../../components/ui/LoadingSkeleton';

export default function ApprovedContracts() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { showToast } = useUiStore();
  const { t } = useTranslation();

  const { data: contracts, isLoading } = useQuery({
    queryKey: ['contracts', 'APPROVED'],
    queryFn: () => contractApi.getByStatus('APPROVED'),
  });

  const archiveMutation = useMutation({
    mutationFn: contractApi.archive,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['contracts'] });
      showToast(t('approvedContracts.archived'));
    },
  });

  const handleDownload = async (row, e) => {
    e?.stopPropagation();
    try {
      await contractApi.downloadPdf(row.id, row.id);
      showToast(t('contractDetails.pdfDownloadStarted'));
    } catch {
      showToast(t('contractDetails.pdfDownloadFailed'), 'warning');
    }
  };

  const handleGenerate = async (row, e) => {
    e?.stopPropagation();
    try {
      await contractApi.generatePdf(row.id);
      queryClient.invalidateQueries({ queryKey: ['contracts'] });
      showToast(t('contractDetails.pdfGenerated'));
      await contractApi.downloadPdf(row.id, row.id);
    } catch {
      showToast(t('contractDetails.pdfDownloadFailed'), 'warning');
    }
  };

  const sendPdfMutation = useMutation({
    mutationFn: contractApi.sendPdf,
    onSuccess: () => showToast(t('approvedContracts.pdfSent')),
  });

  const columns = [
    { key: 'id', header: t('dashboard.contractId') },
    { key: 'client', header: t('dashboard.client') },
    { key: 'projectTitle', header: t('dashboard.project') },
    { key: 'price', header: t('verifiedContracts.price'), render: (row) => `$${row.price?.toLocaleString()}` },
    {
      key: 'status',
      header: t('dashboard.status'),
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: 'actions',
      header: t('draftContracts.actions'),
      render: (row) => (
        <div className="flex items-center gap-1 flex-wrap">
          {row.pdfGenerated ? (
            <Button variant="ghost" size="sm" onClick={(e) => handleDownload(row, e)} title={t('contractDetails.downloadPdf')}>
              <Download size={14} />
            </Button>
          ) : (
            <Button variant="ghost" size="sm" onClick={(e) => handleGenerate(row, e)} title={t('contractDetails.generatePdf')}>
              <FileText size={14} />
            </Button>
          )}
          <Button
            variant="ghost"
            size="sm"
            onClick={(e) => { e.stopPropagation(); sendPdfMutation.mutate(row.id); }}
            loading={sendPdfMutation.isPending}
            title={t('approvedContracts.sendPdf')}
          >
            <Send size={14} />
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={(e) => { e.stopPropagation(); archiveMutation.mutate(row.id); }}
            loading={archiveMutation.isPending}
          >
            <Archive size={14} />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">{t('approvedContracts.title')}</h1>
        <p className="text-sm text-text-muted mt-1">{t('approvedContracts.subtitle')}</p>
      </div>

      <Card>
        {isLoading ? (
          <TableSkeleton rows={3} cols={6} />
        ) : (
          <Table
            columns={columns}
            data={contracts}
            onRowClick={(row) => navigate(`/contracts/${row.id}`)}
            emptyMessage={t('approvedContracts.noApproved')}
          />
        )}
      </Card>
    </div>
  );
}
