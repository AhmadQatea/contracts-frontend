import { STATUS_COLORS } from '../../constants/contractStatus';
import { useTranslation } from '../../i18n/useTranslation';
import { cn } from '../../utils/cn';

export default function StatusBadge({ status, className }) {
  const { t } = useTranslation();

  return (
    <span
      className={cn(
        'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border',
        STATUS_COLORS[status] || STATUS_COLORS.DRAFT,
        className
      )}
    >
      {t(`status.${status}`) || status}
    </span>
  );
}
