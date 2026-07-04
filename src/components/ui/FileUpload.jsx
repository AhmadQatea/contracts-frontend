import { useRef } from 'react';
import { Upload, X, File } from 'lucide-react';
import { cn } from '../../utils/cn';
import { useTranslation } from '../../i18n/useTranslation';

export default function FileUpload({ files = [], onChange, accept, multiple = true, className }) {
  const inputRef = useRef(null);
  const { t } = useTranslation();

  const handleFiles = (fileList) => {
    const newFiles = Array.from(fileList).map((f) => ({
      name: f.name,
      size: formatSize(f.size),
      uploadedAt: new Date().toISOString().split('T')[0],
      file: f,
    }));
    onChange([...files, ...newFiles]);
  };

  const removeFile = (index) => {
    onChange(files.filter((_, i) => i !== index));
  };

  return (
    <div className={cn('space-y-3', className)}>
      <div
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          handleFiles(e.dataTransfer.files);
        }}
        className="border-2 border-dashed border-border rounded-lg p-6 text-center cursor-pointer hover:border-primary/50 hover:bg-surface/50 transition-colors"
      >
        <Upload size={24} className="mx-auto text-text-muted mb-2" />
        <p className="text-sm text-slate-300">{t('fileUpload.dragDrop')}</p>
        <p className="text-xs text-text-muted mt-1">{t('fileUpload.orClick')}</p>
        <input
          ref={inputRef}
          type="file"
          className="hidden"
          accept={accept}
          multiple={multiple}
          onChange={(e) => handleFiles(e.target.files)}
        />
      </div>

      {files.length > 0 && (
        <div className="space-y-2">
          {files.map((file, i) => (
            <div key={i} className="flex items-center gap-3 p-3 bg-surface rounded-lg border border-border">
              <File size={16} className="text-primary shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="text-sm text-slate-200 truncate">{file.name}</p>
                <p className="text-xs text-text-muted">{file.size}</p>
              </div>
              <button
                type="button"
                onClick={() => removeFile(i)}
                className="p-1 text-text-muted hover:text-red-400 cursor-pointer"
              >
                <X size={14} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function formatSize(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
