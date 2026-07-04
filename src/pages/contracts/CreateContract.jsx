import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { contractApi } from '../../api/mockApi';
import { templateApi } from '../../api/templateApi';
import { useUiStore } from '../../store/uiStore';
import { useTranslation } from '../../i18n/useTranslation';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Input, { Textarea, Select } from '../../components/ui/Input';
import FileUpload from '../../components/ui/FileUpload';

export default function CreateContract() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { showToast } = useUiStore();
  const { t } = useTranslation();
  const [attachments, setAttachments] = useState([]);

  const { data: templates = [], isLoading: templatesLoading } = useQuery({
    queryKey: ['templates'],
    queryFn: templateApi.getAll,
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm();

  useEffect(() => {
    if (templates.length) {
      reset((values) => ({
        ...values,
        template: values.template ?? templates[0].name,
      }));
    }
  }, [templates, reset]);

  const createMutation = useMutation({
    mutationFn: contractApi.create,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['contracts'] });
      showToast(t('createContract.draftSaved'));
      navigate(`/contracts/${data.id}`);
    },
  });

  const onSaveDraft = (data) => {
    createMutation.mutate({ ...data, attachments });
  };

  const onGenerate = (data) => {
    createMutation.mutate({ ...data, attachments }, {
      onSuccess: (contract) => {
        showToast(t('createContract.contractGenerated'));
        navigate(`/contracts/${contract.id}`);
      },
    });
  };

  const templateOptions = templates.map((tpl) => ({
    value: tpl.name,
    label: tpl.nameAr ?? tpl.name,
  }));

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold text-white">{t('createContract.title')}</h1>
        <p className="text-sm text-text-muted mt-1">{t('createContract.subtitle')}</p>
      </div>

      <form className="space-y-6">
        <Card title={t('createContract.projectInfo')}>
          <div className="space-y-4">
            <Input
              label={t('createContract.projectTitle')}
              placeholder={t('createContract.projectTitlePlaceholder')}
              error={errors.projectTitle?.message}
              {...register('projectTitle', { required: t('createContract.projectTitleRequired') })}
            />
            <Textarea
              label={t('createContract.projectDescription')}
              placeholder={t('createContract.projectDescriptionPlaceholder')}
              error={errors.projectDescription?.message}
              {...register('projectDescription', { required: t('createContract.descriptionRequired') })}
            />
            <Textarea
              label={t('createContract.functionalRequirements')}
              placeholder={t('createContract.functionalRequirementsPlaceholder')}
              {...register('functionalRequirements')}
            />
            <Textarea
              label={t('createContract.technicalDetails')}
              placeholder={t('createContract.technicalDetailsPlaceholder')}
              {...register('technicalDetails')}
            />
          </div>
        </Card>

        <Card title={t('createContract.contractInfo')}>
          <div className="space-y-4">
            <Input
              label={t('createContract.clientName')}
              placeholder={t('createContract.clientNamePlaceholder')}
              error={errors.client?.message}
              {...register('client', { required: t('createContract.clientRequired') })}
            />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label={t('createContract.price')}
                type="number"
                placeholder="0"
                error={errors.price?.message}
                {...register('price', { required: t('createContract.priceRequired'), valueAsNumber: true })}
              />
              <Input
                label={t('createContract.duration')}
                placeholder={t('createContract.durationPlaceholder')}
                error={errors.duration?.message}
                {...register('duration', { required: t('createContract.durationRequired') })}
              />
            </div>
            <Textarea
              label={t('createContract.scopeIncluded')}
              placeholder={t('createContract.scopeIncludedPlaceholder')}
              {...register('scopeIncluded')}
            />
            <Textarea
              label={t('createContract.scopeExcluded')}
              placeholder={t('createContract.scopeExcludedPlaceholder')}
              {...register('scopeExcluded')}
            />
            <Select
              label={t('createContract.templateSelection')}
              options={templateOptions}
              disabled={templatesLoading || !templateOptions.length}
              {...register('template')}
            />
          </div>
        </Card>

        <Card title={t('fileUpload.attachments')}>
          <FileUpload files={attachments} onChange={setAttachments} />
        </Card>

        <div className="flex items-center gap-3">
          <Button
            type="button"
            variant="secondary"
            loading={createMutation.isPending}
            onClick={handleSubmit(onSaveDraft)}
          >
            {t('createContract.saveDraft')}
          </Button>
          <Button
            type="button"
            loading={createMutation.isPending}
            onClick={handleSubmit(onGenerate)}
          >
            {t('createContract.generateContract')}
          </Button>
        </div>
      </form>
    </div>
  );
}
