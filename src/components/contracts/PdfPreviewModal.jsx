import { FileDown, X } from 'lucide-react';
import Button from '../ui/Button';
import { useTranslation } from '../../i18n/useTranslation';

export default function PdfPreviewModal({ open, pdfUrl, title, onClose, onDownload, downloading }) {
  const { t } = useTranslation();

  if (!open || !pdfUrl) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-6xl h-[90vh] flex flex-col bg-secondary border border-border rounded-xl shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-border shrink-0">
          <h2 className="text-lg font-semibold text-white">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg text-text-muted hover:text-white hover:bg-surface transition-colors cursor-pointer"
          >
            <X size={20} />
          </button>
        </div>
        <iframe
          src={pdfUrl}
          title={title}
          className="flex-1 w-full min-h-0 bg-white"
        />
        <div className="flex justify-end gap-2 px-6 py-4 border-t border-border shrink-0">
          <Button variant="secondary" onClick={onClose}>
            {t('common.cancel')}
          </Button>
          <Button onClick={onDownload} loading={downloading}>
            <FileDown size={14} /> {t('contractDetails.downloadPdf')}
          </Button>
        </div>
      </div>
    </div>
  );
}
