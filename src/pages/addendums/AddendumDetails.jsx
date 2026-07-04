import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { CheckCircle, XCircle, ArrowLeft, Ban } from 'lucide-react';
import { addendumApi, contractApi } from '../../api/mockApi';
import { useUiStore } from '../../store/uiStore';
import { useTranslation } from '../../i18n/useTranslation';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import StatusBadge from '../../components/ui/StatusBadge';
import Timeline from '../../components/ui/Timeline';
import { PageSkeleton } from '../../components/ui/LoadingSkeleton';

export default function AddendumDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { showToast } = useUiStore();
  const { t } = useTranslation();

  const { data: addendum, isLoading } = useQuery({
    queryKey: ['addendum', id],
    queryFn: () => addendumApi.getById(id),
  });

  const { data: parentContract } = useQuery({
    queryKey: ['contract', addendum?.parentContractId],
    queryFn: () => contractApi.getById(addendum.parentContractId),
    enabled: !!addendum?.parentContractId,
  });

  const approveMutation = useMutation({
    mutationFn: () => addendumApi.approve(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['addendums'] });
      showToast(t('addendums.approved'));
    },
  });

  const rejectMutation = useMutation({
    mutationFn: () => addendumApi.reject(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['addendums'] });
      showToast(t('addendums.rejected'), 'warning');
    },
  });

  const cancelMutation = useMutation({
    mutationFn: () => addendumApi.cancel(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['addendums'] });
      showToast(t('addendums.cancelled'), 'warning');
    },
  });

  if (isLoading) return <PageSkeleton />;
  if (!addendum) return <div className="text-text-muted">{t('addendums.notFound')}</div>;

  const timeline = [
    { date: addendum.createdAt, event: t('addendums.created'), user: 'Sarah Admin' },
    ...(addendum.status !== 'DRAFT' ? [{ date: addendum.createdAt, event: t('addendums.statusChanged', { status: t(`status.${addendum.status}`) }), user: 'System' }] : []),
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4 flex-wrap">
        <Button variant="ghost" size="sm" onClick={() => navigate('/addendums')}>
          <ArrowLeft size={16} />
        </Button>
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-white">{addendum.addendumNumber}</h1>
            <StatusBadge status={addendum.status} />
          </div>
          <p className="text-sm text-text-muted mt-1">{t('addendums.detailsSubtitle')}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title={t('addendums.originalSummary')}>
          {parentContract ? (
            <div className="space-y-3 text-sm">
              <Row label={t('addendums.contractId')} value={parentContract.id} />
              <Row label={t('dashboard.project')} value={parentContract.projectTitle} />
              <Row label={t('dashboard.client')} value={parentContract.client} />
              <Row label={t('addendums.originalPrice')} value={`$${parentContract.price?.toLocaleString()}`} />
              <Row label={t('addendums.originalDuration')} value={parentContract.duration} />
            </div>
          ) : (
            <p className="text-sm text-text-muted">{t('addendums.loadingParent')}</p>
          )}
        </Card>

        <Card title={t('addendums.addendumChanges')}>
          <div className="space-y-4">
            <div>
              <p className="text-xs text-text-muted mb-1">{t('addendums.changeDescription')}</p>
              <p className="text-sm text-slate-300 leading-relaxed">{addendum.changeDescription}</p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-text-muted">{t('addendums.additionalCost')}</p>
                <p className="text-lg font-semibold text-accent">${addendum.additionalCost?.toLocaleString()}</p>
              </div>
              <div>
                <p className="text-xs text-text-muted">{t('addendums.additionalDuration')}</p>
                <p className="text-lg font-semibold text-slate-200">{addendum.additionalDuration}</p>
              </div>
            </div>
          </div>
        </Card>

        <Card title={t('contractDetails.timeline')} className="lg:col-span-2">
          <Timeline events={timeline} />
        </Card>
      </div>

      {addendum.status === 'PENDING' && (
        <div className="flex items-center gap-3 flex-wrap">
          <Button onClick={() => approveMutation.mutate()} loading={approveMutation.isPending}>
            <CheckCircle size={16} /> {t('addendums.approveAddendum')}
          </Button>
          <Button variant="danger" onClick={() => rejectMutation.mutate()} loading={rejectMutation.isPending}>
            <XCircle size={16} /> {t('addendums.rejectAddendum')}
          </Button>
        </div>
      )}

      {['DRAFT', 'PENDING'].includes(addendum.status) && (
        <Button variant="secondary" onClick={() => cancelMutation.mutate()} loading={cancelMutation.isPending}>
          <Ban size={16} /> {t('addendums.cancelAddendum')}
        </Button>
      )}
    </div>
  );
}

function Row({ label, value }) {
  return (
    <div className="flex justify-between gap-4">
      <span className="text-text-muted">{label}</span>
      <span className="text-slate-200 text-end">{value}</span>
    </div>
  );
}
