import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { CheckCircle, XCircle } from 'lucide-react';
import { contractApi } from '../../api/mockApi';
import { useUiStore } from '../../store/uiStore';
import { useTranslation } from '../../i18n/useTranslation';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Modal from '../../components/ui/Modal';
import StatusBadge from '../../components/ui/StatusBadge';
import { Textarea } from '../../components/ui/Input';
import { TableSkeleton } from '../../components/ui/LoadingSkeleton';

function VerificationCard({ contract, onVerify, onReject, isLoading, t }) {
  return (
    <Card>
      <div className="flex items-start justify-between mb-6">
        <div>
          <h3 className="text-lg font-semibold text-white">{contract.projectTitle}</h3>
          <p className="text-sm text-text-muted">{contract.id} — {contract.client}</p>
        </div>
        <StatusBadge status={contract.status} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 text-sm">
        <div className="space-y-2">
          <h4 className="font-medium text-slate-300">{t('createContract.projectInfo')}</h4>
          <p className="text-text-muted">{contract.projectDescription}</p>
          <Row label={t('createContract.functionalRequirements')} value={contract.functionalRequirements} />
          <Row label={t('createContract.technicalDetails')} value={contract.technicalDetails} />
        </div>
        <div className="space-y-2">
          <h4 className="font-medium text-slate-300">{t('createContract.contractInfo')}</h4>
          <Row label={t('contractDetails.price')} value={`$${contract.price?.toLocaleString()}`} />
          <Row label={t('contractDetails.duration')} value={contract.duration} />
          <Row label={t('contractDetails.template')} value={contract.template} />
          <Row label={t('contractDetails.scopeIncluded')} value={contract.scopeIncluded} />
          <Row label={t('contractDetails.scopeExcluded')} value={contract.scopeExcluded} />
        </div>
      </div>

      <div className="flex items-center gap-3 mt-6 pt-6 border-t border-border">
        <Button onClick={() => onVerify(contract.id)} loading={isLoading}>
          <CheckCircle size={16} /> {t('pendingVerification.verify')}
        </Button>
        <Button variant="danger" onClick={() => onReject(contract)}>
          <XCircle size={16} /> {t('pendingVerification.reject')}
        </Button>
      </div>
    </Card>
  );
}

function Row({ label, value }) {
  return (
    <div>
      <span className="text-text-muted">{label}: </span>
      <span className="text-slate-200">{value || '—'}</span>
    </div>
  );
}

export default function PendingVerification() {
  const queryClient = useQueryClient();
  const { showToast } = useUiStore();
  const { t } = useTranslation();
  const [rejectModal, setRejectModal] = useState({ open: false, contract: null });
  const { register, handleSubmit, reset } = useForm();

  const { data: contracts, isLoading } = useQuery({
    queryKey: ['contracts', 'SUBMITTED'],
    queryFn: () => contractApi.getByStatus('SUBMITTED'),
  });

  const verifyMutation = useMutation({
    mutationFn: contractApi.verify,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['contracts'] });
      showToast(t('pendingVerification.verified'));
    },
  });

  const rejectMutation = useMutation({
    mutationFn: ({ id, reason }) => contractApi.reject(id, reason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['contracts'] });
      showToast(t('pendingVerification.rejected'), 'warning');
      setRejectModal({ open: false, contract: null });
      reset();
    },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">{t('pendingVerification.title')}</h1>
        <p className="text-sm text-text-muted mt-1">{t('pendingVerification.subtitle')}</p>
      </div>

      {isLoading ? (
        <TableSkeleton rows={3} cols={4} />
      ) : contracts?.length === 0 ? (
        <Card><p className="text-center text-text-muted py-8">{t('pendingVerification.empty')}</p></Card>
      ) : (
        contracts?.map((contract) => (
          <VerificationCard
            key={contract.id}
            contract={contract}
            onVerify={(id) => verifyMutation.mutate(id)}
            onReject={(c) => setRejectModal({ open: true, contract: c })}
            isLoading={verifyMutation.isPending || rejectMutation.isPending}
            t={t}
          />
        ))
      )}

      <Modal open={rejectModal.open} onClose={() => setRejectModal({ open: false, contract: null })} title={t('pendingVerification.rejectTitle')}>
        <form onSubmit={handleSubmit((data) => rejectMutation.mutate({ id: rejectModal.contract.id, reason: data.reason }))} className="space-y-4">
          <Textarea label={t('pendingVerification.rejectionReason')} {...register('reason', { required: true })} />
          <div className="flex justify-end gap-3">
            <Button variant="secondary" type="button" onClick={() => setRejectModal({ open: false, contract: null })}>{t('common.cancel')}</Button>
            <Button variant="danger" type="submit" loading={rejectMutation.isPending}>{t('common.confirm')}</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
