import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { templateApi } from '../../api/templateApi';
import { useTranslation } from '../../i18n/useTranslation';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Modal from '../../components/ui/Modal';

export default function TemplatesList() {
  const { t } = useTranslation();
  const [previewId, setPreviewId] = useState(null);

  const { data: templates = [], isLoading } = useQuery({
    queryKey: ['templates'],
    queryFn: templateApi.getAll,
  });

  const { data: previewTemplate, isLoading: previewLoading } = useQuery({
    queryKey: ['templates', previewId],
    queryFn: () => templateApi.getById(previewId),
    enabled: previewId != null,
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">{t('templatesPage.title')}</h1>
        <p className="text-sm text-text-muted mt-1">{t('templatesPage.subtitle')}</p>
      </div>

      {isLoading ? (
        <p className="text-text-muted">{t('common.loading')}</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {templates.map((tpl) => (
            <Card key={tpl.id ?? tpl.name}>
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3 className="text-lg font-semibold text-white">{tpl.nameAr ?? tpl.name}</h3>
                  <p className="text-sm text-text-muted mt-2">{tpl.name}</p>
                </div>
                {tpl.isActive !== false && (
                  <span className="text-xs text-emerald-400 bg-emerald-400/10 px-2 py-0.5 rounded-full shrink-0">
                    {t('common.active')}
                  </span>
                )}
              </div>
              <div className="flex gap-2 mt-4">
                <Button size="sm" variant="secondary" onClick={() => setPreviewId(tpl.id)}>
                  {t('common.preview')}
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal
        open={previewId != null}
        onClose={() => setPreviewId(null)}
        title={previewTemplate?.nameAr ?? previewTemplate?.name ?? t('templatesPage.preview')}
        size="lg"
      >
        {previewLoading ? (
          <p className="text-text-muted">{t('common.loading')}</p>
        ) : (
          <div
            className="prose prose-invert prose-sm max-w-none text-text-muted"
            dir="rtl"
            dangerouslySetInnerHTML={{ __html: previewTemplate?.bodyHtml ?? '' }}
          />
        )}
      </Modal>
    </div>
  );
}
