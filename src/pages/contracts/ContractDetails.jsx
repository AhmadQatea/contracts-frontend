import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Paperclip, FileDown, Mail, MessageCircle, Upload, Archive, FileStack, Eye } from 'lucide-react';
import { contractApi } from '../../api/contractApi';
import { useUiStore } from '../../store/uiStore';
import { useTranslation } from '../../i18n/useTranslation';
import Card from '../../components/ui/Card';
import StatusBadge from '../../components/ui/StatusBadge';
import Button from '../../components/ui/Button';
import Timeline from '../../components/ui/Timeline';
import FileUpload from '../../components/ui/FileUpload';
import PdfPreviewModal from '../../components/contracts/PdfPreviewModal';
import { PageSkeleton } from '../../components/ui/LoadingSkeleton';

function InfoRow({ label, value }) {
  return (
    <div className="flex justify-between py-2 border-b border-border last:border-0 gap-4">
      <span className="text-sm text-text-muted shrink-0">{label}</span>
      <span className="text-sm text-slate-200 text-end max-w-[60%]">{value || '—'}</span>
    </div>
  );
}

export default function ContractDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { showToast } = useUiStore();
  const { t } = useTranslation();
  const [pdfPreviewUrl, setPdfPreviewUrl] = useState(null);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [downloadLoading, setDownloadLoading] = useState(false);

  const { data: contract, isLoading } = useQuery({
    queryKey: ['contract', id],
    queryFn: () => contractApi.getById(id),
  });

  const { data: activityLog } = useQuery({
    queryKey: ['activity-log', id],
    queryFn: () => contractApi.getActivityLog(id),
    enabled: !!id,
  });

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ['contract', id] });
    queryClient.invalidateQueries({ queryKey: ['contracts'] });
    queryClient.invalidateQueries({ queryKey: ['activity-log', id] });
  };

  const closePdfPreview = () => {
    if (pdfPreviewUrl) {
      URL.revokeObjectURL(pdfPreviewUrl);
    }
    setPdfPreviewUrl(null);
  };

  const openPdfPreview = async (pdfUrl = contract?.pdfUrl) => {
    setPreviewLoading(true);
    try {
      setPdfPreviewUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return null;
      });
      const url = await contractApi.getPdfPreviewUrl(id, pdfUrl);
      setPdfPreviewUrl(url);
    } catch {
      showToast(t('contractDetails.pdfPreviewFailed'), 'warning');
    } finally {
      setPreviewLoading(false);
    }
  };

  const downloadPdf = async (pdfUrl = contract?.pdfUrl) => {
    setDownloadLoading(true);
    try {
      await contractApi.downloadPdf(id, contract?.id ?? id, pdfUrl);
    } catch {
      showToast(t('contractDetails.pdfDownloadFailed'), 'warning');
    } finally {
      setDownloadLoading(false);
    }
  };

  const pdfMutation = useMutation({
    mutationFn: () => contractApi.generatePdf(id),
    onSuccess: async (data) => {
      invalidate();
      showToast(t('contractDetails.pdfGenerated'));
      await openPdfPreview(data?.url);
    },
    onError: () => {
      showToast(t('contractDetails.pdfDownloadFailed'), 'warning');
    },
  });

  const emailMutation = useMutation({
    mutationFn: () => contractApi.sendPdf(id),
    onSuccess: () => { invalidate(); showToast(t('contractDetails.sentEmail')); },
  });

  const sendLinkMutation = useMutation({
    mutationFn: (method) => contractApi.sendExternalLink(id, method),
    onSuccess: (_, method) => {
      invalidate();
      showToast(method === 'whatsapp' ? t('contractDetails.sentWhatsapp') : t('contractDetails.sentEmail'));
    },
  });

  const uploadMutation = useMutation({
    mutationFn: (fileName) => contractApi.uploadSignedCopy(id, fileName),
    onSuccess: () => { invalidate(); showToast(t('contractDetails.signedUploaded')); },
  });

  const archiveMutation = useMutation({
    mutationFn: () => contractApi.archive(id),
    onSuccess: () => { invalidate(); showToast(t('approvedContracts.archived')); navigate('/contracts/archived'); },
  });

  if (isLoading) return <PageSkeleton />;
  if (!contract) return <div className="text-text-muted">{t('contractDetails.notFound')}</div>;

  const canManagePdf = contract.status === 'APPROVED' || contract.status === 'ARCHIVED';
  const activityEvents = activityLog?.map((log) => ({
    date: new Date(log.date).toLocaleString(),
    event: log.action,
    user: log.user,
  })) ?? [];

  const pdfActionButtons = (compact = false) => {
    if (!contract.pdfGenerated) {
      return (
        <Button size="sm" variant="secondary" onClick={() => pdfMutation.mutate()} loading={pdfMutation.isPending}>
          <FileDown size={14} /> {t('contractDetails.generatePdf')}
        </Button>
      );
    }

    return (
      <>
        <Button size="sm" variant="secondary" onClick={() => openPdfPreview()} loading={previewLoading}>
          <Eye size={14} /> {t('contractDetails.previewPdf')}
        </Button>
        <Button size="sm" variant="secondary" onClick={() => downloadPdf()} loading={downloadLoading}>
          <FileDown size={14} /> {t('contractDetails.downloadPdf')}
        </Button>
        {!compact && (
          <Button size="sm" variant="ghost" onClick={() => pdfMutation.mutate()} loading={pdfMutation.isPending}>
            {t('contractDetails.regeneratePdf')}
          </Button>
        )}
      </>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="sm" onClick={() => navigate(-1)}><ArrowLeft size={16} /></Button>
          <div>
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="text-2xl font-bold text-white">{contract.projectTitle}</h1>
              <StatusBadge status={contract.status} />
            </div>
            <p className="text-sm text-text-muted mt-1">{contract.id} — {contract.client}</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {contract.status === 'DRAFT' && (
            <>
              <Button size="sm" onClick={() => sendLinkMutation.mutate('email')} loading={sendLinkMutation.isPending}>
                <Mail size={14} /> {t('contractDetails.sendToClient')}
              </Button>
              <Button size="sm" variant="secondary" onClick={() => sendLinkMutation.mutate('whatsapp')} loading={sendLinkMutation.isPending}>
                <MessageCircle size={14} /> {t('contractDetails.sendWhatsapp')}
              </Button>
            </>
          )}
          {contract.status === 'VERIFIED' && (
            <Button onClick={() => navigate(`/contracts/${id}/approval`)}>{t('contractDetails.proceedApproval')}</Button>
          )}
          {contract.status === 'APPROVED' && (
            <>
              {pdfActionButtons()}
              <Button size="sm" variant="secondary" onClick={() => emailMutation.mutate()} loading={emailMutation.isPending}>
                <Mail size={14} /> {t('contractDetails.sendEmail')}
              </Button>
              <Button size="sm" variant="secondary" onClick={() => navigate(`/addendums/create?contract=${id}`)}>
                <FileStack size={14} /> {t('addendums.createAddendum')}
              </Button>
              <Button size="sm" onClick={() => archiveMutation.mutate()} loading={archiveMutation.isPending}>
                <Archive size={14} /> {t('common.archive')}
              </Button>
            </>
          )}
          {(contract.status === 'ARCHIVED' && contract.pdfGenerated) && pdfActionButtons(true)}
        </div>
      </div>

      <PdfPreviewModal
        open={!!pdfPreviewUrl}
        pdfUrl={pdfPreviewUrl}
        title={`${t('contractDetails.pdfPreviewTitle')} — ${contract.id}`}
        onClose={closePdfPreview}
        onDownload={() => downloadPdf()}
        downloading={downloadLoading}
      />

      {canManagePdf && (
        <Card title={t('contractDetails.pdfDocument')}>
          <p className="text-sm text-text-muted mb-4">
            {contract.pdfGenerated ? t('contractDetails.pdfReadyHint') : t('contractDetails.pdfNotReadyHint')}
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <span className={`text-xs px-2 py-1 rounded-full ${contract.pdfGenerated ? 'bg-emerald-500/15 text-emerald-400' : 'bg-amber-500/15 text-amber-400'}`}>
              {contract.pdfGenerated ? t('contractDetails.pdfGenerated') : t('contractDetails.generatePdf')}
            </span>
            {contract.template && (
              <span className="text-xs text-text-muted">
                {t('contractDetails.template')}: {t(`templates.${contract.template}`) || contract.template}
              </span>
            )}
            <div className="flex flex-wrap gap-2 ms-auto">
              {pdfActionButtons()}
            </div>
          </div>
        </Card>
      )}

      {contract.portalUrl && (
        <Card title={t('contractDetails.clientPortal')}>
          <p className="text-sm text-text-muted mb-2">{t('contractDetails.portalHint')}</p>
          <div className="flex flex-wrap items-center gap-2">
            <code className="text-xs text-primary bg-surface px-3 py-2 rounded-lg break-all flex-1">{contract.portalUrl}</code>
            <Button
              size="sm"
              variant="secondary"
              onClick={() => {
                navigator.clipboard.writeText(contract.portalUrl);
                showToast(t('contractDetails.linkCopied'));
              }}
            >
              {t('common.copy')}
            </Button>
            <Button size="sm" variant="secondary" onClick={() => window.open(contract.portalUrl, '_blank')}>
              {t('common.open')}
            </Button>
          </div>
        </Card>
      )}

      {contract.status === 'APPROVED' && (
        <Card title={t('contractDetails.uploadSigned')}>
          <p className="text-sm text-text-muted mb-4">{t('contractDetails.uploadSignedHint')}</p>
          <FileUpload
            files={[]}
            onChange={(files) => {
              const last = files[files.length - 1];
              if (last?.file) uploadMutation.mutate(last.file);
            }}
            multiple={false}
          />
        </Card>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title={t('contractDetails.projectInfo')}>
          <div className="space-y-1">
            <InfoRow label={t('createContract.projectTitle')} value={contract.projectTitle} />
            <InfoRow label={t('createContract.functionalRequirements')} value={contract.functionalRequirements} />
            <InfoRow label={t('createContract.technicalDetails')} value={contract.technicalDetails} />
          </div>
          <p className="text-sm text-slate-300 mt-4 leading-relaxed">{contract.projectDescription}</p>
        </Card>

        <Card title={t('contractDetails.contractDetails')}>
          <div className="space-y-1">
            <InfoRow label={t('contractDetails.template')} value={t(`templates.${contract.template}`) || contract.template} />
            <InfoRow label={t('contractDetails.price')} value={`$${contract.price?.toLocaleString()}`} />
            <InfoRow label={t('contractDetails.duration')} value={contract.duration} />
            <InfoRow label={t('contractDetails.created')} value={contract.createdAt} />
            <InfoRow label={t('contractDetails.lastUpdated')} value={contract.updatedAt} />
          </div>
        </Card>

        <Card title={t('contractDetails.scopeIncluded')}>
          <p className="text-sm text-slate-300 leading-relaxed">{contract.scopeIncluded || '—'}</p>
        </Card>

        <Card title={t('contractDetails.scopeExcluded')}>
          <p className="text-sm text-slate-300 leading-relaxed">{contract.scopeExcluded || '—'}</p>
        </Card>

        <Card title={t('contractDetails.attachments')}>
          {contract.attachments?.length > 0 ? (
            <div className="space-y-2">
              {contract.attachments.map((file, i) => (
                <div key={i} className="flex items-center gap-3 p-3 bg-surface rounded-lg border border-border">
                  <Paperclip size={16} className="text-primary" />
                  <div className="flex-1">
                    <p className="text-sm text-slate-200">{file.name}</p>
                    <p className="text-xs text-text-muted">{file.size} — {file.uploadedAt}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-text-muted">{t('contractDetails.noAttachments')}</p>
          )}
        </Card>

        <Card title={t('contractDetails.timeline')}>
          <Timeline events={contract.timeline} />
        </Card>

        <Card title={t('contractDetails.activityLog')} className="lg:col-span-2">
          {activityEvents.length > 0 ? (
            <Timeline events={activityEvents} />
          ) : (
            <p className="text-sm text-text-muted">{t('contractDetails.noActivity')}</p>
          )}
        </Card>
      </div>
    </div>
  );
}
