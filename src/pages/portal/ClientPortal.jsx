import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { CheckCircle, FileText, AlertCircle } from 'lucide-react';
import { portalApi } from '../../api/portalApi';
import { useTranslation } from '../../i18n/useTranslation';
import { useUiStore } from '../../store/uiStore';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Input, { Textarea, Checkbox } from '../../components/ui/Input';
import FileUpload from '../../components/ui/FileUpload';
import LanguageSwitcher from '../../components/ui/LanguageSwitcher';
import { PageSkeleton } from '../../components/ui/LoadingSkeleton';

const NATIONAL_ID_PATTERN = /^\d{10}$/;

function normalizeNationalId(value) {
  return String(value ?? '').trim();
}

function validateNationalId(value, message) {
  return NATIONAL_ID_PATTERN.test(normalizeNationalId(value)) || message;
}

export default function ClientPortal() {
  const { token } = useParams();
  const queryClient = useQueryClient();
  const { showToast } = useUiStore();
  const { t } = useTranslation();
  const [identityFiles, setIdentityFiles] = useState([]);
  const [commercialFiles, setCommercialFiles] = useState([]);
  const [identityError, setIdentityError] = useState('');

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['portal', token],
    queryFn: () => portalApi.getContract(token),
    retry: false,
  });

  const confirmForm = useForm({ mode: 'onSubmit' });
  const approveForm = useForm({
    mode: 'onSubmit',
    defaultValues: { terms_accepted: false },
  });
  const rejectForm = useForm({ mode: 'onSubmit' });

  const nationalIdRules = {
    required: t('portal.nationalIdInvalid'),
    validate: (value) => validateNationalId(value, t('portal.nationalIdInvalid')),
  };

  const confirmMutation = useMutation({
    mutationFn: (values) => {
      const formData = new FormData();
      formData.append('full_name', values.full_name.trim());
      formData.append('national_id', normalizeNationalId(values.national_id));
      formData.append('email', values.email.trim());
      formData.append('phone', values.phone.trim());
      formData.append('address', values.address.trim());
      formData.append('identity_image', identityFiles[0].file);
      if (commercialFiles[0]?.file) {
        formData.append('commercial_reg', commercialFiles[0].file);
      }
      return portalApi.confirm(token, formData);
    },
    onSuccess: () => {
      setIdentityError('');
      showToast(t('portal.dataSubmitted'));
      refetch();
      queryClient.invalidateQueries({ queryKey: ['portal', token] });
    },
    onError: (err) => {
      const apiErrors = err.response?.data?.errors;
      if (apiErrors) {
        Object.entries(apiErrors).forEach(([field, messages]) => {
          if (field === 'identity_image') {
            setIdentityError(messages[0]);
            return;
          }
          if (confirmForm.getFieldState(field)) {
            confirmForm.setError(field, { message: messages[0] });
          }
        });
      }
      showToast(err.response?.data?.message || t('portal.submitFailed'), 'warning');
    },
  });

  const approveMutation = useMutation({
    mutationFn: (values) =>
      portalApi.approve(token, {
        approved_by_name: values.approved_by_name.trim(),
        approved_by_national_id: normalizeNationalId(values.approved_by_national_id),
        terms_accepted: values.terms_accepted === true,
        notes: values.notes?.trim() || undefined,
      }),
    onSuccess: () => {
      showToast(t('portal.approved'));
      refetch();
    },
    onError: (err) => {
      showToast(err.response?.data?.message || t('portal.submitFailed'), 'warning');
    },
  });

  const rejectMutation = useMutation({
    mutationFn: (notes) => portalApi.reject(token, notes),
    onSuccess: () => {
      showToast(t('portal.modificationSent'), 'warning');
      refetch();
    },
  });

  const onConfirmSubmit = (values) => {
    if (!identityFiles[0]?.file) {
      setIdentityError(t('portal.identityRequired'));
      showToast(t('portal.identityRequired'), 'warning');
      return;
    }
    setIdentityError('');
    confirmMutation.mutate(values);
  };

  if (isLoading) return <PageSkeleton />;

  if (error || !data?.contract) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center p-4">
        <Card className="max-w-md text-center">
          <AlertCircle className="mx-auto text-red-400 mb-4" size={48} />
          <h1 className="text-xl font-bold text-white">{t('portal.invalidToken')}</h1>
          <p className="text-text-muted mt-2">{t('portal.invalidTokenHint')}</p>
        </Card>
      </div>
    );
  }

  const { contract, client_info, can_submit, can_approve } = data;
  const company = contract.company ?? { name: 'A2ZSolutions' };
  const confirmErrors = confirmForm.formState.errors;
  const approveErrors = approveForm.formState.errors;

  return (
    <div className="min-h-screen bg-black">
      <header className="border-b border-border bg-surface/80 backdrop-blur-md sticky top-0 z-10">
        <div className="max-w-3xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <FileText className="text-primary" size={24} />
            <div>
              <p className="text-sm text-text-muted">{company.name}</p>
              <h1 className="text-lg font-bold text-white">{t('portal.title')}</h1>
            </div>
          </div>
          <LanguageSwitcher />
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-8 space-y-6">
        <Card>
          <p className="text-xs text-text-muted mb-1">{contract.contract_number}</p>
          <h2 className="text-xl font-bold text-white">{contract.project_title}</h2>
          <p className="text-sm text-slate-300 mt-3 leading-relaxed">{contract.project_description}</p>
          <div className="grid grid-cols-2 gap-4 mt-4 text-sm">
            <div><span className="text-text-muted">{t('portal.price')}:</span> <span className="text-white">{contract.price?.toLocaleString()} SAR</span></div>
            <div><span className="text-text-muted">{t('portal.duration')}:</span> <span className="text-white">{contract.duration}</span></div>
          </div>
          {contract.scope_included && (
            <div className="mt-4">
              <p className="text-sm font-medium text-text-muted">{t('portal.scopeIncluded')}</p>
              <p className="text-sm text-slate-300 mt-1">{contract.scope_included}</p>
            </div>
          )}
        </Card>

        {can_submit && (
          <Card title={t('portal.confirmData')}>
            <form noValidate onSubmit={confirmForm.handleSubmit(onConfirmSubmit)} className="space-y-4">
              <Input
                label={t('portal.fullName')}
                error={confirmErrors.full_name?.message}
                {...confirmForm.register('full_name', { required: t('portal.fullName') })}
              />
              <Input
                label={t('portal.nationalId')}
                type="text"
                inputMode="numeric"
                autoComplete="off"
                maxLength={10}
                placeholder="0123456789"
                error={confirmErrors.national_id?.message}
                {...confirmForm.register('national_id', nationalIdRules)}
              />
              <p className="text-xs text-text-muted -mt-2">{t('portal.nationalIdHint')}</p>
              <Input
                label={t('portal.email')}
                type="email"
                error={confirmErrors.email?.message}
                {...confirmForm.register('email', { required: true })}
              />
              <Input
                label={t('portal.phone')}
                type="tel"
                error={confirmErrors.phone?.message}
                {...confirmForm.register('phone', { required: true })}
              />
              <Textarea
                label={t('portal.address')}
                error={confirmErrors.address?.message}
                {...confirmForm.register('address', { required: true })}
              />
              <div>
                <p className="text-sm text-text-muted mb-2">{t('portal.identityImage')}</p>
                <FileUpload
                  files={identityFiles}
                  onChange={(files) => {
                    setIdentityFiles(files);
                    if (files[0]?.file) setIdentityError('');
                  }}
                  multiple={false}
                  accept="image/*"
                />
                {identityError && <p className="text-xs text-red-400 mt-1">{identityError}</p>}
              </div>
              <div>
                <p className="text-sm text-text-muted mb-2">{t('portal.commercialReg')}</p>
                <FileUpload files={commercialFiles} onChange={setCommercialFiles} multiple={false} accept=".pdf,image/*" />
              </div>
              <Button type="submit" loading={confirmMutation.isPending}>{t('portal.submitData')}</Button>
            </form>
          </Card>
        )}

        {client_info && !can_submit && (
          <Card title={t('portal.submittedData')}>
            <div className="text-sm space-y-2 text-slate-300">
              <p><span className="text-text-muted">{t('portal.fullName')}:</span> {client_info.full_name}</p>
              <p><span className="text-text-muted">{t('portal.nationalId')}:</span> {client_info.national_id ?? client_info.nationalId}</p>
              <p><span className="text-text-muted">{t('portal.email')}:</span> {client_info.email}</p>
              <p><span className="text-text-muted">{t('portal.phone')}:</span> {client_info.phone}</p>
            </div>
          </Card>
        )}

        {can_approve && (
          <Card title={t('portal.legalApproval')}>
            <form noValidate onSubmit={approveForm.handleSubmit((v) => approveMutation.mutate(v))} className="space-y-4">
              <Input
                label={t('portal.fullName')}
                defaultValue={client_info?.full_name ?? ''}
                error={approveErrors.approved_by_name?.message}
                {...approveForm.register('approved_by_name', { required: true })}
              />
              <Input
                label={t('portal.nationalId')}
                type="text"
                inputMode="numeric"
                maxLength={10}
                defaultValue={client_info?.national_id ?? client_info?.nationalId ?? ''}
                error={approveErrors.approved_by_national_id?.message}
                {...approveForm.register('approved_by_national_id', nationalIdRules)}
              />
              <Checkbox
                label={t('portal.termsAccepted')}
                error={approveErrors.terms_accepted?.message}
                {...approveForm.register('terms_accepted', { required: true })}
              />
              <Textarea label={t('portal.notes')} {...approveForm.register('notes')} />
              <Button type="submit" loading={approveMutation.isPending}>
                <CheckCircle size={16} /> {t('portal.approveContract')}
              </Button>
            </form>
            <form noValidate onSubmit={rejectForm.handleSubmit((v) => rejectMutation.mutate(v.modification_notes))} className="mt-6 pt-6 border-t border-border space-y-4">
              <Textarea label={t('portal.requestModification')} {...rejectForm.register('modification_notes', { required: true })} />
              <Button type="submit" variant="danger" loading={rejectMutation.isPending}>{t('portal.sendModification')}</Button>
            </form>
          </Card>
        )}

        {contract.status === 'APPROVED' && (
          <Card className="text-center py-8">
            <CheckCircle className="mx-auto text-emerald-400 mb-4" size={48} />
            <h3 className="text-lg font-bold text-white">{t('portal.approvedTitle')}</h3>
            <p className="text-text-muted mt-2">{t('portal.approvedHint')}</p>
          </Card>
        )}

        {contract.status === 'SUBMITTED' && !can_submit && (
          <Card className="text-center py-6">
            <p className="text-slate-300">{t('portal.pendingVerification')}</p>
          </Card>
        )}
      </main>
    </div>
  );
}
