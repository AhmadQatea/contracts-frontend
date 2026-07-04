import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { addendumApi } from '../../api/mockApi';
import { useTranslation } from '../../i18n/useTranslation';
import { usePagination } from '../../hooks/usePagination';
import Card from '../../components/ui/Card';
import Table from '../../components/ui/Table';
import StatusBadge from '../../components/ui/StatusBadge';
import Button from '../../components/ui/Button';
import SearchBar from '../../components/ui/SearchBar';
import Pagination from '../../components/ui/Pagination';
import { TableSkeleton } from '../../components/ui/LoadingSkeleton';

const PAGE_SIZE = 8;

export default function AddendumList() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [search, setSearch] = useState('');

  const { data: addendums, isLoading } = useQuery({
    queryKey: ['addendums'],
    queryFn: addendumApi.getAll,
  });

  const filtered = addendums?.filter((a) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return a.addendumNumber.toLowerCase().includes(q) || a.parentContractId.toLowerCase().includes(q);
  }) ?? [];

  const { paginatedItems, page, setPage, totalPages, totalItems } = usePagination(filtered, PAGE_SIZE);

  const columns = [
    { key: 'addendumNumber', header: t('addendums.addendumNumber') },
    { key: 'parentContractId', header: t('addendums.parentContract') },
    { key: 'additionalCost', header: t('addendums.additionalCost'), render: (row) => `$${row.additionalCost?.toLocaleString()}` },
    { key: 'additionalDuration', header: t('addendums.additionalDuration') },
    { key: 'status', header: t('dashboard.status'), render: (row) => <StatusBadge status={row.status} /> },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">{t('addendums.title')}</h1>
          <p className="text-sm text-text-muted mt-1">{t('addendums.subtitle')}</p>
        </div>
        <Button onClick={() => navigate('/addendums/create')}><Plus size={16} /> {t('addendums.createAddendum')}</Button>
      </div>

      <Card>
        <div className="mb-4"><SearchBar value={search} onChange={setSearch} placeholder={t('common.search')} className="max-w-md" /></div>
        {isLoading ? <TableSkeleton rows={3} cols={5} /> : (
          <>
            <Table columns={columns} data={paginatedItems} onRowClick={(row) => navigate(`/addendums/${row.id}`)} emptyMessage={t('addendums.noAddendums')} />
            <Pagination page={page} totalPages={totalPages} totalItems={totalItems} pageSize={PAGE_SIZE} onPageChange={setPage} />
          </>
        )}
      </Card>
    </div>
  );
}
