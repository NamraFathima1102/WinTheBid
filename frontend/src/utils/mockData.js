/**
 * Temporary Phase 3 mock data.
 * Screens read and update an in-memory copy through DataContext.
 * Replace that store with src/services/api.js (VITE_API_BASE_URL) when the API is live.
 */

const hour = 60 * 60 * 1000;
const day = 24 * hour;

export const demoUser = {
  id: 'u-demo',
  name: 'Alex Morgan',
  email: 'alex.morgan@winthebid.dev',
  phone: '+1 (512) 555-0148',
  location: 'Austin, TX',
  memberSince: '2024-03-12',
  bio: 'Collector of cameras, prints, and quiet furniture.',
  role: 'USER',
  status: 'ACTIVE',
  bidPoints: 2450,
};

export const demoAdmin = {
  id: 'a-demo',
  name: 'Jordan Hale',
  email: 'jordan.hale@winthebid.dev',
  phone: '+1 (415) 555-0199',
  location: 'San Francisco, CA',
  memberSince: '2023-11-02',
  bio: 'Keeps the catalog honest and the clocks on time.',
  role: 'ADMIN',
  status: 'ACTIVE',
  bidPoints: 0,
};

const CATEGORIES = [
  { id: 'electronics', name: 'Electronics', description: 'Cameras, audio, and tools you can still service.' },
  { id: 'watches', name: 'Watches & Jewelry', description: 'Wristwatches and small jewelry with a paper trail.' },
  { id: 'art', name: 'Art & Collectibles', description: 'Original work, prints, and catalogued objects.' },
  { id: 'vehicles', name: 'Vehicles', description: 'Cars and project vehicles sold as seen.' },
  { id: 'fashion', name: 'Fashion', description: 'Tailored clothing and archival pieces.' },
  { id: 'home', name: 'Home & Design', description: 'Furniture and objects for a lived-in room.' },
];

const maya = { id: 'u-maya', name: 'Maya Chen', rating: 4.9, location: 'Seattle, WA', memberSince: '2024-06-01' };
const luis = { id: 'u-luis', name: 'Luis Ortega', rating: 4.8, location: 'Santa Fe, NM', memberSince: '2023-09-18' };
const priya = { id: 'u-priya', name: 'Priya Shah', rating: 5, location: 'Chicago, IL', memberSince: '2025-01-09' };
const alexSeller = {
  id: demoUser.id,
  name: demoUser.name,
  rating: 4.9,
  location: demoUser.location,
  memberSince: demoUser.memberSince,
};

function at(now, offset) {
  return new Date(now + offset).toISOString();
}

function bid(id, bidderId, bidderName, amount, time) {
  return { id, bidderId, bidderName, amount, time };
}

function lot(partial) {
  const bids = [...(partial.bids || [])].sort(
    (a, b) => b.amount - a.amount || new Date(b.time) - new Date(a.time),
  );
  return {
    needsReview: false,
    ...partial,
    bids,
    currentBid: bids.length ? bids[0].amount : partial.startingPrice,
  };
}

export function createMockState() {
  const now = Date.now();

  const auctions = [
    lot({
      id: 'fuji-x100',
      title: 'Fujifilm X100VI, boxed',
      description:
        'Black body with the original box, strap, and a spare battery. Shutter count is under 4,000. Sold by a working photographer who is moving to a larger system.',
      categoryId: 'electronics',
      status: 'ACTIVE',
      images: [
        'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=1400&q=80',
        'https://images.unsplash.com/photo-1502920917128-1aa500764cbd?auto=format&fit=crop&w=1400&q=80',
      ],
      startingPrice: 900,
      minIncrement: 25,
      seller: maya,
      startTime: at(now, -2 * day),
      endTime: at(now, 8 * hour),
      bids: [
        bid('b-fuji-1', 'u-demo', 'Alex Morgan', 1425, at(now, -2 * hour)),
        bid('b-fuji-2', 'u-samira', 'Samira Cole', 1400, at(now, -5 * hour)),
        bid('b-fuji-3', 'u-chris', 'Chris Dalton', 1300, at(now, -9 * hour)),
      ],
    }),
    lot({
      id: 'seamaster',
      title: 'Omega Seamaster, 2018',
      description:
        'Blue dial, full links, and service papers from 2024. The bracelet has light desk wear. It keeps time and ships insured within the United States.',
      categoryId: 'watches',
      status: 'ACTIVE',
      images: [
        'https://images.unsplash.com/photo-1523170335258-f5ed11844a49?auto=format&fit=crop&w=1400&q=80',
        'https://images.unsplash.com/photo-1524805444758-089113d48a6d?auto=format&fit=crop&w=1400&q=80',
      ],
      startingPrice: 2200,
      minIncrement: 50,
      seller: luis,
      startTime: at(now, -4 * day),
      endTime: at(now, 2 * day),
      bids: [
        bid('b-sea-1', 'u-elena', 'Elena Voss', 3100, at(now, -3 * hour)),
        bid('b-sea-2', 'u-demo', 'Alex Morgan', 3050, at(now, -6 * hour)),
        bid('b-sea-3', 'u-chris', 'Chris Dalton', 2900, at(now, -20 * hour)),
      ],
    }),
    lot({
      id: 'harbor-study',
      title: 'Harbor Study, oil on linen',
      description:
        'A 24 by 30 inch harbor study in oil. The work is signed on the reverse and can be collected in Austin or crated for freight. This listing belongs to the sample seller account.',
      categoryId: 'art',
      status: 'ACTIVE',
      images: [
        'https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?auto=format&fit=crop&w=1400&q=80',
        'https://images.unsplash.com/photo-1547891654-e66ed7ebb968?auto=format&fit=crop&w=1400&q=80',
      ],
      startingPrice: 400,
      minIncrement: 20,
      seller: alexSeller,
      startTime: at(now, -1 * day),
      endTime: at(now, 26 * hour),
      bids: [
        bid('b-art-1', 'u-samira', 'Samira Cole', 640, at(now, -1 * hour)),
        bid('b-art-2', 'u-elena', 'Elena Voss', 600, at(now, -8 * hour)),
      ],
    }),
    lot({
      id: 'alpine-coupe',
      title: '1972 Alpine A110 project',
      description:
        'A matching-numbers project car with the body off the chassis and the drivetrain present. It is not road registered. Inspection is available in Chicago before the auction opens.',
      categoryId: 'vehicles',
      status: 'UPCOMING',
      needsReview: true,
      images: [
        'https://images.unsplash.com/photo-1494976388531-d1058494cdd8?auto=format&fit=crop&w=1400&q=80',
        'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1400&q=80',
      ],
      startingPrice: 18000,
      minIncrement: 250,
      seller: priya,
      startTime: at(now, 1.5 * day),
      endTime: at(now, 8 * day),
      bids: [],
    }),
    lot({
      id: 'atelier-coat',
      title: 'Atelier wool overcoat, size 38',
      description:
        'Charcoal wool overcoat from a small atelier run. Size 38, unworn, with the cloth label intact. It will be listed by the sample seller account when the start time arrives.',
      categoryId: 'fashion',
      status: 'UPCOMING',
      images: [
        'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1400&q=80',
        'https://images.unsplash.com/photo-1487222477894-8943e31ef7b2?auto=format&fit=crop&w=1400&q=80',
      ],
      startingPrice: 180,
      minIncrement: 10,
      seller: alexSeller,
      startTime: at(now, 6 * hour),
      endTime: at(now, 4 * day),
      bids: [],
    }),
    lot({
      id: 'lounge-chair',
      title: 'Walnut lounge chair, one owner',
      description:
        'A low walnut lounge chair with the original cushions recovered once in oatmeal linen. No structural repairs. The sample bidder won this closed lot.',
      categoryId: 'home',
      status: 'ENDED',
      images: [
        'https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?auto=format&fit=crop&w=1400&q=80',
        'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=1400&q=80',
      ],
      startingPrice: 600,
      minIncrement: 25,
      seller: maya,
      startTime: at(now, -12 * day),
      endTime: at(now, -2 * day),
      bids: [
        bid('b-chair-1', 'u-demo', 'Alex Morgan', 1250, at(now, -2 * day)),
        bid('b-chair-2', 'u-luis', 'Luis Ortega', 1200, at(now, -3 * day)),
        bid('b-chair-3', 'u-samira', 'Samira Cole', 1100, at(now, -4 * day)),
      ],
    }),
    lot({
      id: 'print-set',
      title: 'Numbered lithograph set of 12',
      description:
        'A complete set of twelve numbered lithographs, edition 42 of 150, with the folio sleeve. One sheet has a soft corner. The sample bidder finished second.',
      categoryId: 'art',
      status: 'ENDED',
      images: [
        'https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=1400&q=80',
        'https://images.unsplash.com/photo-1460661419201-fd4cecdf8a8b?auto=format&fit=crop&w=1400&q=80',
      ],
      startingPrice: 150,
      minIncrement: 10,
      seller: luis,
      startTime: at(now, -14 * day),
      endTime: at(now, -5 * day),
      bids: [
        bid('b-print-1', 'u-elena', 'Elena Voss', 420, at(now, -5 * day)),
        bid('b-print-2', 'u-demo', 'Alex Morgan', 400, at(now, -6 * day)),
        bid('b-print-3', 'u-chris', 'Chris Dalton', 360, at(now, -7 * day)),
      ],
    }),
    lot({
      id: 'studio-monitors',
      title: 'Pair of studio monitors',
      description:
        'A matched pair of nearfield monitors with cables and isolation pads. They were used in a small editing room and are free of rattle. No bids from the sample account yet.',
      categoryId: 'electronics',
      status: 'ACTIVE',
      images: [
        'https://images.unsplash.com/photo-1545454675-3531b543be5d?auto=format&fit=crop&w=1400&q=80',
        'https://images.unsplash.com/photo-1484704849700-f032a568e944?auto=format&fit=crop&w=1400&q=80',
      ],
      startingPrice: 350,
      minIncrement: 15,
      seller: priya,
      startTime: at(now, -3 * day),
      endTime: at(now, 3 * day),
      bids: [bid('b-mon-1', 'u-chris', 'Chris Dalton', 510, at(now, -4 * hour))],
    }),
  ];

  const users = [
    { ...demoUser },
    { id: 'u-maya', name: 'Maya Chen', email: 'maya.chen@example.com', phone: '', location: 'Seattle, WA', memberSince: '2024-06-01', bio: '', role: 'USER', status: 'ACTIVE', bidPoints: 860 },
    { id: 'u-luis', name: 'Luis Ortega', email: 'luis.ortega@example.com', phone: '', location: 'Santa Fe, NM', memberSince: '2023-09-18', bio: '', role: 'USER', status: 'ACTIVE', bidPoints: 1200 },
    { id: 'u-priya', name: 'Priya Shah', email: 'priya.shah@example.com', phone: '', location: 'Chicago, IL', memberSince: '2025-01-09', bio: '', role: 'USER', status: 'ACTIVE', bidPoints: 430 },
    { id: 'u-samira', name: 'Samira Cole', email: 'samira.cole@example.com', phone: '', location: 'Brooklyn, NY', memberSince: '2024-02-11', bio: '', role: 'USER', status: 'ACTIVE', bidPoints: 640 },
    { id: 'u-elena', name: 'Elena Voss', email: 'elena.voss@example.com', phone: '', location: 'Portland, OR', memberSince: '2022-12-03', bio: '', role: 'USER', status: 'ACTIVE', bidPoints: 990 },
    { id: 'u-chris', name: 'Chris Dalton', email: 'chris.dalton@example.com', phone: '', location: 'Denver, CO', memberSince: '2025-04-22', bio: '', role: 'USER', status: 'ACTIVE', bidPoints: 210 },
    { id: 'u-riley', name: 'Riley Quinn', email: 'riley.quinn@example.com', phone: '', location: 'Miami, FL', memberSince: '2025-08-30', bio: '', role: 'USER', status: 'SUSPENDED', bidPoints: 40 },
    { ...demoAdmin },
  ];

  const notifications = [
    { id: 'n1', userId: 'u-demo', title: 'You are leading the Fujifilm X100VI', body: 'Your $1,425 bid is the high bid. The lot closes in a few hours.', time: at(now, -2 * hour), read: false, kind: 'bid' },
    { id: 'n2', userId: 'u-demo', title: 'Outbid on the Omega Seamaster', body: 'Elena Voss bid $3,100. The next legal bid is $3,150.', time: at(now, -3 * hour), read: false, kind: 'bid' },
    { id: 'n3', userId: 'u-demo', title: 'New bid on Harbor Study', body: 'Samira Cole is leading your listing at $640.', time: at(now, -1 * hour), read: false, kind: 'bid' },
    { id: 'n4', userId: 'u-demo', title: 'You won the walnut lounge chair', body: 'Your $1,250 bid stood when the clock ran out.', time: at(now, -2 * day), read: true, kind: 'bid' },
    { id: 'n5', userId: 'u-demo', title: 'Welcome to WinTheBid', body: 'Your opening Bid Points are ready. They are a preview balance, not a cash wallet.', time: at(now, -30 * day), read: true, kind: 'account' },
    { id: 'n6', userId: 'a-demo', title: 'Vehicle listing needs a look', body: 'The 1972 Alpine A110 is queued before it opens for bids.', time: at(now, -5 * hour), read: false, kind: 'system' },
    { id: 'n7', userId: 'a-demo', title: 'Riley Quinn is suspended', body: 'The account cannot bid or list until it is activated again.', time: at(now, -2 * day), read: true, kind: 'account' },
    { id: 'n8', userId: 'a-demo', title: 'Catalog is quiet overnight', body: 'Four lots are live. No payment disputes are open in this preview.', time: at(now, -8 * hour), read: true, kind: 'system' },
  ];

  const ledgers = {
    'u-demo': [
      { id: 'p1', userId: 'u-demo', time: '2024-03-12T15:00:00.000Z', description: 'Welcome points', amount: 500, type: 'credit' },
      { id: 'p2', userId: 'u-demo', time: '2024-11-02T15:00:00.000Z', description: 'Listing reward', amount: 150, type: 'credit' },
      { id: 'p3', userId: 'u-demo', time: '2025-08-19T15:00:00.000Z', description: 'Redeemed toward packing', amount: -200, type: 'debit' },
      { id: 'p4', userId: 'u-demo', time: '2026-02-01T15:00:00.000Z', description: 'Quarterly bonus', amount: 2000, type: 'credit' },
    ],
  };

  return {
    categories: CATEGORIES.map((category) => ({ ...category })),
    auctions,
    users,
    notifications,
    ledgers,
  };
}
