import { useQuery } from '@tanstack/react-query';
import {
  FileText,
  FileEdit,
  Send,
  ShieldCheck,
  CheckCircle,
  FileStack,
} from 'lucide-react';
import { contractApi } from '../api/contractApi';
import { dashboardApi } from '../api/dashboardApi';
import { StatCard } from '../components/ui/Card';
import Card from '../components/ui/Card';
import Table from '../components/ui/Table';
import StatusBadge from '../components/ui/StatusBadge';
import { PageSkeleton } from '../components/ui/LoadingSkeleton';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from '../i18n/useTranslation';

function StatusChart({ data, t }) {
  const max = Math.max(...data.map((d) => d.count), 1);

  return (
    <div className="space-y-4">
      {data.map((item) => (
        <div key={item.status} className="flex items-center gap-4">
          <span className="text-sm text-text-muted w-24">{t(`chart.${item.status}`) || item.status}</span>
          <div className="flex-1 h-6 bg-surface rounded-full overflow-hidden">
            <div
              className="h-full bg-primary rounded-full transition-all duration-500"
              style={{ width: `${(item.count / max) * 100}%` }}
            />
          </div>
          <span className="text-sm font-medium text-slate-200 w-8 text-end">{item.count}</span>
        </div>
      ))}
    </div>
  );
}

export default function Dashboard() {
  const navigate = useNavigate();
  const { t } = useTranslation();

  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ['dashboard-stats'],
    queryFn: () => contractApi.getStats(),
  });

  const { data: contracts } = useQuery({
    queryKey: ['contracts'],
    queryFn: contractApi.getAll,
  });

  const { data: chartData } = useQuery({
    queryKey: ['chart-data'],
    queryFn: dashboardApi.getChartData,
  });

  const { data: activities } = useQuery({
    queryKey: ['activities'],
    queryFn: dashboardApi.getActivities,
  });

  if (statsLoading) return <PageSkeleton />;

  const recentContracts = contracts?.slice(0, 5) ?? [];

  const contractColumns = [
    { key: 'id', header: t('dashboard.contractId') },
    { key: 'client', header: t('dashboard.client') },
    { key: 'projectTitle', header: t('dashboard.project') },
    { key: 'createdAt', header: t('dashboard.created') },
    {
      key: 'status',
      header: t('dashboard.status'),
      render: (row) => <StatusBadge status={row.status} />,
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">{t('dashboard.title')}</h1>
        <p className="text-sm text-text-muted mt-1">{t('dashboard.subtitle')}</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <StatCard title={t('dashboard.totalContracts')} value={stats?.total ?? 0} icon={FileText} color="primary" />
        <StatCard title={t('dashboard.draft')} value={stats?.draft ?? 0} icon={FileEdit} color="blue" />
        <StatCard title={t('dashboard.submitted')} value={stats?.submitted ?? 0} icon={Send} color="amber" />
        <StatCard title={t('dashboard.verified')} value={stats?.verified ?? 0} icon={ShieldCheck} color="accent" />
        <StatCard title={t('dashboard.approved')} value={stats?.approved ?? 0} icon={CheckCircle} color="emerald" />
        <StatCard title={t('dashboard.addendums')} value={stats?.addendums ?? 0} icon={FileStack} color="primary" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card title={t('dashboard.recentContracts')} className="lg:col-span-2">
          <Table
            columns={contractColumns}
            data={recentContracts}
            onRowClick={(row) => navigate(`/contracts/${row.id}`)}
            emptyMessage={t('table.empty')}
          />
        </Card>

        <Card title={t('dashboard.contractStatus')}>
          {chartData && <StatusChart data={chartData} t={t} />}
        </Card>
      </div>

      <Card title={t('dashboard.recentActivities')}>
        <div className="space-y-4">
          {activities?.map((activity) => (
            <div key={activity.id} className="flex items-start gap-3 pb-4 border-b border-border last:border-0 last:pb-0">
              <div className="w-2 h-2 rounded-full bg-primary mt-2 shrink-0" />
              <div className="flex-1">
                <p className="text-sm text-slate-300">{t(activity.messageKey, activity.params)}</p>
                <p className="text-xs text-text-muted mt-1">{t(activity.timeKey)}</p>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
