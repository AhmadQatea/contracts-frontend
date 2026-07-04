import { useForm } from 'react-hook-form';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { contractApi, addendumApi } from '../../api/mockApi';
import { useUiStore } from '../../store/uiStore';
import { useTranslation } from '../../i18n/useTranslation';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Input, { Textarea, Select } from '../../components/ui/Input';

export default function CreateAddendum() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { showToast } = useUiStore();
  const { t } = useTranslation();

  const { data: contracts } = useQuery({
    queryKey: ['contracts', 'APPROVED'],
    queryFn: () => contractApi.getByStatus('APPROVED'),
  });

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();

  const createMutation = useMutation({
    mutationFn: addendumApi.create,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['addendums'] });
      showToast(t('addendums.saved'));
      navigate(`/addendums/${data.id}`);
    },
  });

  const sendMutation = useMutation({
    mutationFn: async (data) => {
      const addendum = await addendumApi.create(data);
      return addendumApi.sendToClient(addendum.id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['addendums'] });
      showToast(t('addendums.sentToClient'));
      navigate('/addendums');
    },
  });

  const contractOptions = [
    { value: '', label: t('addendums.selectParent') },
    ...(contracts?.map((c) => ({
      value: c.id,
      label: `${c.id} — ${c.projectTitle}`,
    })) ?? []),
  ];

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold text-white">{t('addendums.createTitle')}</h1>
        <p className="text-sm text-text-muted mt-1">{t('addendums.createSubtitle')}</p>
      </div>

      <Card>
        <form className="space-y-4">
          <Select
            label={t('addendums.parentContract')}
            options={contractOptions}
            error={errors.parentContractId?.message}
            {...register('parentContractId', { required: t('addendums.parentRequired') })}
          />
          <Textarea
            label={t('addendums.changeDescription')}
            placeholder={t('addendums.changeDescriptionPlaceholder')}
            error={errors.changeDescription?.message}
            {...register('changeDescription', { required: t('addendums.descriptionRequired') })}
          />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label={t('addendums.additionalCost')}
              type="number"
              placeholder="0"
              error={errors.additionalCost?.message}
              {...register('additionalCost', { required: t('addendums.costRequired'), valueAsNumber: true })}
            />
            <Input
              label={t('addendums.additionalDuration')}
              placeholder={t('createContract.durationPlaceholder')}
              error={errors.additionalDuration?.message}
              {...register('additionalDuration', { required: t('addendums.durationRequired') })}
            />
          </div>

          <div className="flex items-center gap-3 pt-4">
            <Button
              type="button"
              variant="secondary"
              loading={createMutation.isPending}
              onClick={handleSubmit((data) => createMutation.mutate(data))}
            >
              {t('common.save')}
            </Button>
            <Button
              type="button"
              loading={sendMutation.isPending}
              onClick={handleSubmit((data) => sendMutation.mutate(data))}
            >
              {t('draftContracts.sendToClient')}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
