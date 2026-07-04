import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { useEffect } from 'react';
import { settingsApi } from '../api/settingsApi';
import { useUiStore } from '../store/uiStore';
import { useTranslation } from '../i18n/useTranslation';
import Card from '../components/ui/Card';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';
import { PageSkeleton } from '../components/ui/LoadingSkeleton';

function flatSettings(grouped) {
  if (!grouped || typeof grouped !== 'object') return {};
  const flat = {};
  Object.values(grouped).forEach((group) => {
    if (group && typeof group === 'object') {
      Object.assign(flat, group);
    }
  });
  return flat;
}

export default function Settings() {
  const { showToast } = useUiStore();
  const { t } = useTranslation();
  const queryClient = useQueryClient();

  const { data: settingsGrouped, isLoading } = useQuery({
    queryKey: ['settings'],
    queryFn: settingsApi.getAll,
  });

  const { data: templates = [] } = useQuery({
    queryKey: ['templates'],
    queryFn: settingsApi.getTemplates,
  });

  const flat = flatSettings(settingsGrouped);

  const { register, handleSubmit, reset } = useForm({
    defaultValues: {
      company_name: 'A2ZSolutions',
      support_email: 'support@a2zsolutions.com',
      frontend_url: 'http://localhost:5173',
      portal_token_expiry_days: '30',
    },
  });

  useEffect(() => {
    if (flat && Object.keys(flat).length) {
      reset({
        company_name: flat.company_name ?? '',
        support_email: flat.support_email ?? '',
        frontend_url: flat.frontend_url ?? '',
        portal_token_expiry_days: flat.portal_token_expiry_days ?? '30',
      });
    }
  }, [flat, reset]);

  const saveMutation = useMutation({
    mutationFn: (values) =>
      settingsApi.update([
        { key: 'company_name', value: values.company_name, group: 'company' },
        { key: 'support_email', value: values.support_email, group: 'notifications' },
        { key: 'frontend_url', value: values.frontend_url, group: 'system' },
        { key: 'portal_token_expiry_days', value: values.portal_token_expiry_days, group: 'system' },
      ]),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['settings'] });
      showToast(t('settings.saved'));
    },
  });

  if (isLoading) return <PageSkeleton />;

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold text-white">{t('settings.title')}</h1>
        <p className="text-sm text-text-muted mt-1">{t('settings.subtitle')}</p>
      </div>

      <form onSubmit={handleSubmit((v) => saveMutation.mutate(v))} className="space-y-6">
        <Card title={t('settings.companyInfo')}>
          <div className="space-y-4">
            <Input label={t('settings.companyName')} {...register('company_name')} />
            <Input label={t('settings.supportEmail')} type="email" {...register('support_email')} />
          </div>
        </Card>

        <Card title={t('settings.contractTemplates')}>
          <p className="text-sm text-text-muted mb-4">{t('settings.templatesHint')}</p>
          <div className="space-y-2">
            {(templates.length ? templates : []).map((tpl) => (
              <div key={tpl.id ?? tpl.name} className="flex items-center justify-between p-3 bg-surface rounded-lg border border-border">
                <span className="text-sm text-slate-200">{tpl.name_ar ?? tpl.name}</span>
                <span className="text-xs text-emerald-400 bg-emerald-400/10 px-2 py-0.5 rounded-full">{t('common.active')}</span>
              </div>
            ))}
          </div>
        </Card>

        <Card title={t('settings.systemSettings')}>
          <div className="space-y-4">
            <Input label={t('settings.apiReady')} {...register('frontend_url')} />
            <Input label="Portal Token Expiry (days)" type="number" {...register('portal_token_expiry_days')} />
          </div>
        </Card>

        <Button type="submit" loading={saveMutation.isPending}>{t('common.save')}</Button>
      </form>
    </div>
  );
}
