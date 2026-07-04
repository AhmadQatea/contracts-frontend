import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { CheckCircle, XCircle } from 'lucide-react';
import { contractApi } from '../../api/mockApi';
import { useAuthStore } from '../../store/authStore';
import { useUiStore } from '../../store/uiStore';
import { useTranslation } from '../../i18n/useTranslation';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import { Textarea, Checkbox } from '../../components/ui/Input';
import StatusBadge from '../../components/ui/StatusBadge';
import { PageSkeleton } from '../../components/ui/LoadingSkeleton';

export default function FinalApproval() {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user } = useAuthStore();
  const { showToast } = useUiStore();
  const { t } = useTranslation();

  const { data: contract, isLoading } = useQuery({
    queryKey: ['contract', id],
    queryFn: () => contractApi.getById(id),
  });

  const { register, handleSubmit, watch } = useForm({ defaultValues: { confirmReview: false } });
  const confirmReview = watch('confirmReview');

  const approveMutation = useMutation({
    mutationFn: (notes) =>
      contractApi.approve(id, {
        approvedBy: user?.name || 'Sarah Admin',
        userAgent: navigator.userAgent,
        ipAddress: '192.168.1.10',
        approvalDate: new Date().toISOString(),
        notes,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['contracts'] });
      showToast(t('finalApproval.approved'));
      navigate(`/contracts/${id}`);
    },
  });

  const rejectMutation = useMutation({
    mutationFn: (reason) => contractApi.reject(id, reason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['contracts'] });
      showToast(t('finalApproval.rejected'), 'warning');
      navigate('/contracts/draft');
    },
  });

  if (isLoading) return <PageSkeleton />;
  if (!contract) return <div className="text-text-muted">{t('contractDetails.notFound')}</div>;

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold text-white">{t('finalApproval.title')}</h1>
        <p className="text-sm text-text-muted mt-1">{t('finalApproval.subtitle', { id: contract.id })}</p>
      </div>

      <Card>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-white">{contract.projectTitle}</h3>
          <StatusBadge status={contract.status} />
        </div>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div><span className="text-text-muted">{t('dashboard.client')}:</span> <span className="text-slate-200">{contract.client}</span></div>
          <div><span className="text-text-muted">{t('contractDetails.price')}:</span> <span className="text-slate-200">${contract.price?.toLocaleString()}</span></div>
        </div>
      </Card>

      <Card title={t('finalApproval.termsTitle')}>
        <p className="text-sm text-slate-300 leading-relaxed">{t('finalApproval.termsBody')}</p>
      </Card>

      <Card title={t('finalApproval.approvalConfirmation')}>
        <form onSubmit={handleSubmit((data) => approveMutation.mutate(data.notes))} className="space-y-4">
          <Checkbox label={t('finalApproval.confirmReview')} {...register('confirmReview', { required: true })} />
          <Textarea label={t('finalApproval.notes')} placeholder={t('finalApproval.notesPlaceholder')} {...register('notes')} />

          <div className="flex items-center gap-3 flex-wrap">
            <Button type="submit" loading={approveMutation.isPending} disabled={!confirmReview}>
              <CheckCircle size={16} /> {t('finalApproval.approveContract')}
            </Button>
            <Button type="button" variant="danger" onClick={() => rejectMutation.mutate(t('finalApproval.rejectReason'))} loading={rejectMutation.isPending}>
              <XCircle size={16} /> {t('finalApproval.rejectContract')}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
