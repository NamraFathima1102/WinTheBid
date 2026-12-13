import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import AuctionCard from '../../components/AuctionCard';
import EmptyState from '../../components/EmptyState';
import PageHeader from '../../components/PageHeader';
import Pagination from '../../components/Pagination';
import SearchAndFilters from '../../components/SearchAndFilters';
import { useData } from '../../context/DataContext';
import usePageTitle from '../../hooks/usePageTitle';
import { filterAuctions } from '../../utils/auction';

const PAGE_SIZE = 6;

function readFilters(params) {
  return {
    q: params.get('q') || '',
    category: params.get('category') || '',
    status: params.get('status') || '',
    min: params.get('min') || '',
    max: params.get('max') || '',
    sort: params.get('sort') || 'ending',
  };
}

export default function BrowseAuctionsPage() {
  usePageTitle('Auctions');
  const { auctions, categories } = useData();
  const [params, setParams] = useSearchParams();
  const filters = readFilters(params);
  const [page, setPage] = useState(1);
  const filterKey = params.toString();

  useEffect(() => {
    setPage(1);
  }, [filterKey]);

  const rows = useMemo(
    () => filterAuctions(auctions, filters, categories),
    [auctions, filters, categories],
  );
  const pageCount = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const safePage = Math.min(page, pageCount);
  const slice = rows.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const onChange = (patch) => {
    const next = { ...filters, ...patch };
    const query = new URLSearchParams();
    Object.entries(next).forEach(([key, value]) => {
      if (!value) return;
      if (key === 'sort' && value === 'ending') return;
      query.set(key, value);
    });
    setParams(query);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Catalog"
        title="Browse auctions"
        description="Filter by keyword, category, status, and price. The sort keeps live lots ahead when you leave it on ending soon."
      />
      <SearchAndFilters value={filters} onChange={onChange} categories={categories} />
      {slice.length === 0 ? (
        <EmptyState
          title="No auctions match"
          message="Clear a filter or try a shorter keyword. Cancelled lots stay in the catalog when you ask for them."
        />
      ) : (
        <ul className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {slice.map((auction) => (
            <li key={auction.id}>
              <AuctionCard auction={auction} />
            </li>
          ))}
        </ul>
      )}
      {rows.length > PAGE_SIZE && (
        <Pagination page={safePage} pageCount={pageCount} onPageChange={setPage} />
      )}
    </div>
  );
}
