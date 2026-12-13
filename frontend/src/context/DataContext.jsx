import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api, extractApiError, resolveMediaUrl, TOKEN_STORAGE_KEY } from '../services/api';
import { formatMoney } from '../utils/format';

const DataContext = createContext(null);

function mapBid(bid) {
  return {
    id: String(bid.id),
    bidderId: String(bid.bidderId),
    bidderName: bid.bidderName,
    amount: Number(bid.amount),
    time: bid.createdAt,
  };
}

function mapAuction(item) {
  const images = Array.isArray(item.images) && item.images.length
    ? item.images.map((img) => resolveMediaUrl(img.imageUrl))
    : item.primaryImageUrl
      ? [resolveMediaUrl(item.primaryImageUrl)]
      : ['https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=80'];

  const bids = Array.isArray(item.bids) ? item.bids.map(mapBid) : [];

  return {
    id: String(item.id),
    title: item.title,
    description: item.description,
    categoryId: String(item.category?.id ?? ''),
    categoryName: item.category?.name ?? 'General',
    images,
    startingPrice: Number(item.startingPrice),
    currentBid: Number(item.currentHighestBid ?? item.startingPrice),
    minIncrement: Number(item.minBidIncrement),
    startTime: item.startTime,
    endTime: item.endTime,
    status: item.status,
    bidCount: Number(item.bidCount ?? bids.length),
    winnerId: item.winnerId ? String(item.winnerId) : null,
    needsReview: Number(item.startingPrice) >= 10000,
    seller: item.seller
      ? {
          id: String(item.seller.id),
          name: item.seller.fullName,
          avatarUrl: resolveMediaUrl(item.seller.avatarUrl),
          location: 'Verified Seller',
          memberSince: '2026-01-01',
        }
      : { id: '0', name: 'Seller', location: 'Verified Seller' },
    bids,
  };
}

function mapUser(person) {
  return {
    id: String(person.id),
    name: person.fullName,
    fullName: person.fullName,
    email: person.email,
    phone: person.phone || '',
    bio: person.bio || '',
    location: 'Verified Member',
    memberSince: person.createdAt ? String(person.createdAt).slice(0, 10) : '2026-01-01',
    role: person.role,
    status: person.active ? 'ACTIVE' : 'SUSPENDED',
    bidPoints: Number(person.bidPoints ?? 0),
  };
}

export function DataProvider({ children }) {
  const [categories, setCategories] = useState([]);
  const [auctions, setAuctions] = useState([]);
  const [users, setUsers] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [ledgers, setLedgers] = useState({});
  const [loading, setLoading] = useState(true);

  const loadPublicData = useCallback(async () => {
    try {
      const [catRes, aucRes] = await Promise.all([
        api.get('/categories'),
        api.get('/auctions', { params: { page: 0, size: 100 } }),
      ]);
      setCategories(
        (catRes.data || []).map((c) => ({
          id: String(c.id),
          name: c.name,
          description: c.description || '',
        })),
      );
      const list = aucRes.data?.content || aucRes.data || [];
      setAuctions(list.map(mapAuction));
    } catch (err) {
      console.error('Failed to load public catalog:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  const loadAuthenticatedData = useCallback(async () => {
    const token = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (!token) {
      setNotifications([]);
      setUsers([]);
      return;
    }
    try {
      const meRes = await api.get('/users/me');
      const me = meRes.data;
      const userId = String(me.id);

      const [notifRes, pointsRes] = await Promise.all([
        api.get('/users/me/notifications', { params: { page: 0, size: 50 } }),
        api.get('/users/me/bid-points'),
      ]);

      const rawNotes = notifRes.data?.content || notifRes.data || [];
      setNotifications(
        rawNotes.map((n) => ({
          id: String(n.id),
          userId,
          title: n.title,
          body: n.message,
          time: n.createdAt,
          read: Boolean(n.read),
          kind: String(n.type || 'SYSTEM').toLowerCase(),
        })),
      );

      const txns = pointsRes.data?.transactions || [];
      setLedgers((prev) => ({
        ...prev,
        [userId]: txns.map((t) => ({
          id: String(t.id),
          userId,
          time: t.createdAt,
          description: t.reason,
          amount: Number(t.pointsDelta),
          type: Number(t.pointsDelta) >= 0 ? 'credit' : 'debit',
        })),
      }));

      if (me.role === 'ADMIN') {
        const usersRes = await api.get('/admin/users', { params: { page: 0, size: 100 } });
        const rawUsers = usersRes.data?.content || usersRes.data || [];
        setUsers(rawUsers.map(mapUser));
      } else {
        setUsers([mapUser(me)]);
      }
    } catch {
      // Token may be expired or guest session
    }
  }, []);

  useEffect(() => {
    loadPublicData();
    loadAuthenticatedData();
  }, [loadPublicData, loadAuthenticatedData]);

  const fetchAuctionDetail = useCallback(async (id) => {
    try {
      const res = await api.get(`/auctions/${id}`);
      const mapped = mapAuction(res.data);
      setAuctions((prev) => {
        const exists = prev.some((a) => a.id === mapped.id);
        return exists ? prev.map((a) => (a.id === mapped.id ? mapped : a)) : [mapped, ...prev];
      });
      return mapped;
    } catch {
      return null;
    }
  }, []);

  const placeBid = async (auctionId, bidder, amount) => {
    try {
      const res = await api.post(`/auctions/${auctionId}/bids`, { amount: Number(amount) });
      await Promise.all([fetchAuctionDetail(auctionId), loadAuthenticatedData()]);
      return {
        ok: true,
        message: `You're the high bidder at ${formatMoney(res.data.currentHighestBid)}.`,
        pointsAwarded: res.data.pointsAwarded || 5,
      };
    } catch (err) {
      return { ok: false, message: extractApiError(err, 'Unable to place bid.') };
    }
  };

  const createAuction = async (payload) => {
    const res = await api.post('/auctions', {
      title: payload.title.trim(),
      description: payload.description.trim(),
      categoryId: Number(payload.categoryId),
      startingPrice: Number(payload.startingPrice),
      minBidIncrement: Number(payload.minIncrement),
      startTime: new Date(payload.startTime).toISOString(),
      endTime: new Date(payload.endTime).toISOString(),
    });
    const created = mapAuction(res.data);
    await loadPublicData();
    return created;
  };

  const updateAuction = async (id, payload) => {
    try {
      const res = await api.put(`/auctions/${id}`, {
        title: payload.title.trim(),
        description: payload.description.trim(),
        categoryId: Number(payload.categoryId),
        startingPrice: Number(payload.startingPrice),
        minBidIncrement: Number(payload.minIncrement),
        startTime: new Date(payload.startTime).toISOString(),
        endTime: new Date(payload.endTime).toISOString(),
      });
      const updated = mapAuction(res.data);
      await loadPublicData();
      return { ok: true, auction: updated };
    } catch (err) {
      return { ok: false, message: extractApiError(err, 'Could not update listing.') };
    }
  };

  const cancelAuction = async (id) => {
    try {
      await api.post(`/auctions/${id}/cancel`);
      await loadPublicData();
      return { ok: true };
    } catch (err) {
      return { ok: false, message: extractApiError(err, 'Could not cancel listing.') };
    }
  };

  const removeAuction = async (id) => {
    try {
      await api.post(`/admin/auctions/${id}/cancel`);
      await loadPublicData();
      return { ok: true };
    } catch (err) {
      return { ok: false, message: extractApiError(err, 'Could not cancel listing.') };
    }
  };

  const setUserStatus = async (id) => {
    try {
      await api.patch(`/admin/users/${id}/toggle-active`);
      await loadAuthenticatedData();
      return { ok: true };
    } catch (err) {
      return { ok: false, message: extractApiError(err, 'Could not update user status.') };
    }
  };

  const markNotificationRead = async (id) => {
    try {
      await api.patch(`/users/me/notifications/${id}/read`);
      setNotifications((prev) => prev.map((n) => (n.id === String(id) ? { ...n, read: true } : n)));
    } catch {
      // ignore
    }
  };

  const markAllNotificationsRead = async () => {
    try {
      await api.patch('/users/me/notifications/read-all');
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    } catch {
      // ignore
    }
  };

  const addCategory = () => ({ ok: false, message: 'Admin category creation endpoint can be added in Phase 11.' });
  const updateCategory = () => ({ ok: false, message: 'Admin category update endpoint can be added in Phase 11.' });
  const deleteCategory = () => ({ ok: false, message: 'Admin category delete endpoint can be added in Phase 11.' });
  const syncPublicIdentity = () => loadPublicData();

  const value = {
    categories,
    auctions,
    users,
    notifications,
    ledgers,
    loading,
    loadPublicData,
    loadAuthenticatedData,
    fetchAuctionDetail,
    placeBid,
    createAuction,
    updateAuction,
    cancelAuction,
    removeAuction,
    addCategory,
    updateCategory,
    deleteCategory,
    setUserStatus,
    markNotificationRead,
    markAllNotificationsRead,
    syncPublicIdentity,
  };

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export function useData() {
  const context = useContext(DataContext);
  if (!context) throw new Error('useData must be used within DataProvider');
  return context;
}