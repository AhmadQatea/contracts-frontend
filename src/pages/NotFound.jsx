import { useNavigate } from 'react-router-dom';
import { FileQuestion } from 'lucide-react';
import { useTranslation } from '../i18n/useTranslation';
import Button from '../components/ui/Button';

export default function NotFound() {
  const navigate = useNavigate();
  const { t } = useTranslation();

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
      <div className="p-4 rounded-full bg-secondary border border-border mb-6">
        <FileQuestion size={48} className="text-text-muted" />
      </div>
      <h1 className="text-4xl font-bold text-white mb-2">{t('notFound.title')}</h1>
      <p className="text-text-muted mb-6">{t('notFound.message')}</p>
      <Button onClick={() => navigate('/dashboard')}>{t('notFound.backToDashboard')}</Button>
    </div>
  );
}
