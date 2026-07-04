import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Filter } from 'lucide-react';
import { auditApi } from '../api/mockApi';
import { mockUsers } from '../data/mockData';
import { useTranslation } from '../i18n/useTranslation';
import Card from '../components/ui/Card';
import Table from '../components/ui/Table';
import Input, { Select } from '../components/ui/Input';
import Button from '../components/ui/Button';
import { TableSkeleton } from '../components/ui/LoadingSkeleton';

export default function AuditLogs() {
  const { t } = useTranslation();
  const [filters, setFilters] = useState({
    dateFrom: '',
    dateTo: '',
    user: '',
    contract: '',
  });
  const [appliedFilters, setAppliedFilters] = useState({});

  const { data: logs, isLoading } = useQuery({
    queryKey: ['audit-logs', appliedFilters],
    queryFn: () => auditApi.getAll(appliedFilters),
  });

  const handleApplyFilters = () => {
    setAppliedFilters({ ...filters });
  };

  const handleClearFilters = () => {
    setFilters({ dateFrom: '', dateTo: '', user: '', contract: '' });
    setAppliedFilters({});
  };

  const columns = [
    {
      key: 'date',
      header: t('auditLogs.date'),
      render: (row) => new Date(row.date).toLocaleString(),
    },
    { key: 'user', header: t('auditLogs.user') },
    { key: 'action', header: t('auditLogs.action') },
    { key: 'contract', header: t('auditLogs.contract') },
    { key: 'ipAddress', header: t('auditLogs.ipAddress') },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">{t('auditLogs.title')}</h1>
        <p className="text-sm text-text-muted mt-1">{t('auditLogs.subtitle')}</p>
      </div>

      <Card title={t('auditLogs.filters')}>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Input
            label={t('auditLogs.dateFrom')}
            type="date"
            value={filters.dateFrom}
            onChange={(e) => setFilters({ ...filters, dateFrom: e.target.value })}
          />
          <Input
            label={t('auditLogs.dateTo')}
            type="date"
            value={filters.dateTo}
            onChange={(e) => setFilters({ ...filters, dateTo: e.target.value })}
          />
          <Select
            label={t('auditLogs.user')}
            options={[
              { value: '', label: t('common.allUsers') },
              ...mockUsers.map((u) => ({ value: u, label: u })),
            ]}
            value={filters.user}
            onChange={(e) => setFilters({ ...filters, user: e.target.value })}
          />
          <Input
            label={t('auditLogs.contractId')}
            placeholder={t('auditLogs.contractIdPlaceholder')}
            value={filters.contract}
            onChange={(e) => setFilters({ ...filters, contract: e.target.value })}
          />
        </div>
        <div className="flex items-center gap-3 mt-4">
          <Button size="sm" onClick={handleApplyFilters}>
            <Filter size={14} /> {t('common.applyFilters')}
          </Button>
          <Button size="sm" variant="ghost" onClick={handleClearFilters}>
            {t('common.clear')}
          </Button>
        </div>
      </Card>

      <Card>
        {isLoading ? (
          <TableSkeleton rows={8} cols={5} />
        ) : (
          <Table columns={columns} data={logs} emptyMessage={t('auditLogs.noLogs')} />
        )}
      </Card>
    </div>
  );
}
