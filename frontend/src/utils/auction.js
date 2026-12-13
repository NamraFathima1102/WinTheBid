export function displayPrice(auction) {
  if (!auction) return 0;
  return auction.bids?.length ? Number(auction.currentBid) : Number(auction.startingPrice);
}

export function nextMinimum(auction) {
  if (!auction?.bids?.length) return Number(auction.startingPrice) || 0;
  return Number(auction.currentBid) + Number(auction.minIncrement);
}

export function leader(auction) {
  if (!auction?.bids?.length) return null;
  return [...auction.bids].sort(
    (a, b) => b.amount - a.amount || new Date(b.time) - new Date(a.time),
  )[0];
}

export function userHighBid(auction, userId) {
  const mine = (auction?.bids || []).filter((bid) => bid.bidderId === userId);
  if (!mine.length) return null;
  return mine.reduce((best, bid) => (bid.amount > best.amount ? bid : best));
}

export function effectiveStatus(auction, now = Date.now()) {
  if (!auction || auction.status === 'CANCELLED') return 'CANCELLED';
  const start = new Date(auction.startTime).getTime();
  const end = new Date(auction.endTime).getTime();
  if (Number.isNaN(start) || Number.isNaN(end)) return auction.status || 'ACTIVE';
  if (now < start) return 'UPCOMING';
  if (now >= end) return 'ENDED';
  return 'ACTIVE';
}

export function userBidState(auction, userId, now = Date.now()) {
  if (!userId || !userHighBid(auction, userId)) return null;
  const winning = leader(auction)?.bidderId === userId;
  const status = effectiveStatus(auction, now);
  if (status === 'ENDED') return winning ? 'WON' : 'LOST';
  if (status === 'CANCELLED') return 'CLOSED';
  if (status === 'UPCOMING') return 'SCHEDULED';
  return winning ? 'WINNING' : 'OUTBID';
}

export function categoryName(categories, id) {
  return categories.find((category) => category.id === id)?.name || 'Uncategorized';
}

export function slugify(value) {
  return String(value || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

export function filterAuctions(auctions, filters, categories, now = Date.now()) {
  const query = (filters.q || '').trim().toLowerCase();
  const min = filters.min === '' || filters.min == null ? null : Number(filters.min);
  const max = filters.max === '' || filters.max == null ? null : Number(filters.max);

  const rows = auctions.filter((auction) => {
    const status = effectiveStatus(auction, now);
    if (filters.status && status !== filters.status) return false;
    if (filters.category && auction.categoryId !== filters.category) return false;
    const price = displayPrice(auction);
    if (min != null && Number.isFinite(min) && price < min) return false;
    if (max != null && Number.isFinite(max) && price > max) return false;
    if (!query) return true;
    const name = categoryName(categories, auction.categoryId);
    const haystack = [auction.title, auction.description, auction.seller?.name, name]
      .join(' ')
      .toLowerCase();
    return haystack.includes(query);
  });

  const sort = filters.sort || 'ending';
  const rank = { ACTIVE: 0, UPCOMING: 1, ENDED: 2, CANCELLED: 3 };
  return [...rows].sort((a, b) => {
    if (sort === 'newest') return new Date(b.startTime) - new Date(a.startTime);
    if (sort === 'price-asc') return displayPrice(a) - displayPrice(b);
    if (sort === 'price-desc') return displayPrice(b) - displayPrice(a);
    if (sort === 'bids') return (b.bids?.length || 0) - (a.bids?.length || 0);
    const byStatus = (rank[effectiveStatus(a, now)] ?? 9) - (rank[effectiveStatus(b, now)] ?? 9);
    if (byStatus !== 0) return byStatus;
    return new Date(a.endTime) - new Date(b.endTime);
  });
}
