import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { Eye, Edit, Trash2, Archive, Plus } from 'lucide-react';
import { contractApi } from '../../api/contractApi';
import { useUiStore } from '../../store/uiStore';
import { useTranslation } from '../../i18n/useTranslation';
import { CONTRACT_STATUS } from '../../constants/contractStatus';
import Card from '../../components/ui/Card';
import Table from '../../components/ui/Table';
import StatusBadge from '../../components/ui/StatusBadge';
import Button from '../../components/ui/Button';
import SearchBar from '../../components/ui/SearchBar';
import Pagination from '../../components/ui/Pagination';
import Input, { Select } from '../../components/ui/Input';
import { TableSkeleton } from '../../components/ui/LoadingSkeleton';

const PAGE_SIZE = 8;

export default function ContractsList() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { showToast } = useUiStore();
  const { t } = useTranslation();

  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [applied, setApplied] = useState({ search: '', status: '', page: 1 });

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['contracts-search', applied],
    queryFn: () =>
      contractApi.search({
        query: applied.search,
        status: applied.status,
        page: applied.page,
        pageSize: PAGE_SIZE,
      }),
  });

  const deleteMutation = useMutation({
    mutationFn: contractApi.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['contracts'] });
      queryClient.invalidateQueries({ queryKey: ['contracts-search'] });
      showToast(t('draftContracts.deleted'));
    },
  });

  const archiveMutation = useMutation({
    mutationFn: contractApi.archive,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['contracts'] });
      queryClient.invalidateQueries({ queryKey: ['contracts-search'] });
      showToast(t('approvedContracts.archived'));
    },
  });

  const applyFilters = () => {
    setApplied({ search, status, page: 1 });
  };

  const clearFilters = () => {
    setSearch('');
    setStatus('');
    setApplied({ search: '', status: '', page: 1 });
  };

  const columns = [
    { key: 'id', header: t('dashboard.contractId') },
    { key: 'client', header: t('dashboard.client') },
    { key: 'projectTitle', header: t('dashboard.project') },
    { key: 'price', header: t('verifiedContracts.price'), render: (row) => `$${row.price?.toLocaleString()}` },
    { key: 'createdAt', header: t('dashboard.created') },
    {
      key: 'status',
      header: t('dashboard.status'),
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: 'actions',
      header: t('draftContracts.actions'),
      render: (row) => (
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="sm" onClick={(e) => { e.stopPropagation(); navigate(`/contracts/${row.id}`); }} title={t('common.open')}>
            <Eye size={14} />
          </Button>
          {row.status === 'DRAFT' && (
            <>
              <Button variant="ghost" size="sm" onClick={(e) => { e.stopPropagation(); navigate(`/contracts/${row.id}`); }} title={t('common.edit')}>
                <Edit size={14} />
              </Button>
              <Button variant="ghost" size="sm" onClick={(e) => { e.stopPropagation(); deleteMutation.mutate(row.id); }} title={t('common.delete')}>
                <Trash2 size={14} className="text-red-400" />
              </Button>
            </>
          )}
          {row.status === 'APPROVED' && (
            <Button variant="ghost" size="sm" onClick={(e) => { e.stopPropagation(); archiveMutation.mutate(row.id); }} title={t('common.archive')}>
              <Archive size={14} />
            </Button>
          )}
        </div>
      ),
    },
  ];

  const statusOptions = [
    { value: '', label: t('contractsList.allStatuses') },
    ...CONTRACT_STATUS.map((s) => ({ value: s, label: t(`status.${s}`) })),
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">{t('contractsList.title')}</h1>
          <p className="text-sm text-text-muted mt-1">{t('contractsList.subtitle')}</p>
        </div>
        <Button onClick={() => navigate('/contracts/create')}>
            <Plus size={16} /> {t('nav.createContract')}
          </Button>
      </div>

      <Card title={t('contractsList.filters')}>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder={t('common.search')}
          />
          <Select
            label={t('dashboard.status')}
            options={statusOptions}
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          />
          <div className="flex items-end gap-2">
            <Button size="sm" onClick={applyFilters}>{t('common.applyFilters')}</Button>
            <Button size="sm" variant="ghost" onClick={clearFilters}>{t('common.clear')}</Button>
          </div>
        </div>
      </Card>

      <Card>
        {isLoading ? (
          <TableSkeleton rows={6} cols={7} />
        ) : isError ? (
          <div className="text-center py-12 space-y-3">
            <p className="text-sm text-red-400">{t('contractsList.loadError')}</p>
            <Button size="sm" variant="secondary" onClick={() => refetch()}>{t('common.retry')}</Button>
          </div>
        ) : (
          <>
            <Table
              columns={columns}
              data={data?.data}
              onRowClick={(row) => navigate(`/contracts/${row.id}`)}
              emptyMessage={t('contractsList.noContracts')}
            />
            <Pagination
              page={applied.page}
              totalPages={data?.totalPages ?? 1}
              totalItems={data?.total ?? 0}
              pageSize={PAGE_SIZE}
              onPageChange={(p) => setApplied((prev) => ({ ...prev, page: p }))}
            />
          </>
        )}
      </Card>
    </div>
  );
}
