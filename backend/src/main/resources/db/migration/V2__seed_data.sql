-- Demo passwords are BCrypt hashes of Admin@123 and User@123.
-- Auction clocks are relative to migration time so the sample lots stay active or upcoming.

INSERT INTO categories (name, description, icon_name) VALUES
    ('Electronics', 'Cameras, audio, and tools you can still service.', 'camera'),
    ('Watches & Jewelry', 'Wristwatches and small jewelry with a paper trail.', 'gem'),
    ('Art & Collectibles', 'Original work, prints, and catalogued objects.', 'palette'),
    ('Vehicles', 'Cars and project vehicles sold as seen.', 'car'),
    ('Fashion', 'Tailored clothing and archival pieces.', 'shirt'),
    ('Home & Design', 'Furniture and objects for a lived-in room.', 'home');

INSERT INTO users (
    full_name, email, password_hash, phone, bio, role, active, bid_points
) VALUES
    (
        'Jordan Hale',
        'admin@winthebid.com',
        '$2b$10$h5nfwZ/nC1b9Z6Vd2TilA.Ra7r9MwbZXkP/u27q6kAMIrHoz0zTtK',
        '+1 415 555 0199',
        'Keeps the catalog honest and the clocks on time.',
        'ADMIN',
        1,
        10
    ),
    (
        'Alex Morgan',
        'user@winthebid.com',
        '$2b$10$OBpYNmIilHNZ4Dh5tr282eFLMhplBsJ2SF89dNAlp1UpWCnJ6a10q',
        '+1 512 555 0148',
        'Collector of cameras, prints, and quiet furniture.',
        'USER',
        1,
        500
    );

INSERT INTO bid_point_transactions (user_id, points_delta, reason, created_at)
SELECT id, 10, 'Sample bid activity', UTC_TIMESTAMP(6)
FROM users WHERE email = 'admin@winthebid.com';

INSERT INTO bid_point_transactions (user_id, points_delta, reason, created_at)
SELECT id, 500, 'Welcome points', UTC_TIMESTAMP(6)
FROM users WHERE email = 'user@winthebid.com';

INSERT INTO auctions (
    seller_id, category_id, title, description,
    starting_price, current_highest_bid, min_bid_increment,
    start_time, end_time, status
)
SELECT u.id, c.id,
    'Fujifilm X100VI, boxed',
    'Black body with the original box, strap, and a spare battery. Shutter count is under 4,000. Sold by the sample seller account.',
    900.00, 1425.00, 25.00,
    DATE_SUB(UTC_TIMESTAMP(6), INTERVAL 2 DAY),
    DATE_ADD(UTC_TIMESTAMP(6), INTERVAL 8 HOUR),
    'ACTIVE'
FROM users u
JOIN categories c ON c.name = 'Electronics'
WHERE u.email = 'user@winthebid.com';

INSERT INTO auctions (
    seller_id, category_id, title, description,
    starting_price, current_highest_bid, min_bid_increment,
    start_time, end_time, status
)
SELECT u.id, c.id,
    'Omega Seamaster, 2018',
    'Blue dial, full links, and service papers from 2024. The bracelet has light desk wear. It ships insured within the United States.',
    2200.00, 3100.00, 50.00,
    DATE_SUB(UTC_TIMESTAMP(6), INTERVAL 4 DAY),
    DATE_ADD(UTC_TIMESTAMP(6), INTERVAL 2 DAY),
    'ACTIVE'
FROM users u
JOIN categories c ON c.name = 'Watches & Jewelry'
WHERE u.email = 'user@winthebid.com';

INSERT INTO auctions (
    seller_id, category_id, title, description,
    starting_price, current_highest_bid, min_bid_increment,
    start_time, end_time, status
)
SELECT u.id, c.id,
    '1972 Alpine A110 project',
    'A matching-numbers project car with the body off the chassis and the drivetrain present. It is not road registered. Inspection is available before bidding opens.',
    18000.00, 18000.00, 250.00,
    DATE_ADD(UTC_TIMESTAMP(6), INTERVAL 36 HOUR),
    DATE_ADD(UTC_TIMESTAMP(6), INTERVAL 8 DAY),
    'UPCOMING'
FROM users u
JOIN categories c ON c.name = 'Vehicles'
WHERE u.email = 'user@winthebid.com';

INSERT INTO auctions (
    seller_id, category_id, title, description,
    starting_price, current_highest_bid, min_bid_increment,
    start_time, end_time, status
)
SELECT u.id, c.id,
    'Atelier wool overcoat, size 38',
    'Charcoal wool overcoat from a small atelier run. Size 38, unworn, with the cloth label intact.',
    180.00, 180.00, 10.00,
    DATE_ADD(UTC_TIMESTAMP(6), INTERVAL 6 HOUR),
    DATE_ADD(UTC_TIMESTAMP(6), INTERVAL 4 DAY),
    'UPCOMING'
FROM users u
JOIN categories c ON c.name = 'Fashion'
WHERE u.email = 'user@winthebid.com';

INSERT INTO auction_images (auction_id, image_url, is_primary, display_order)
SELECT id, 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=1400&q=80', 1, 0
FROM auctions WHERE title = 'Fujifilm X100VI, boxed';

INSERT INTO auction_images (auction_id, image_url, is_primary, display_order)
SELECT id, 'https://images.unsplash.com/photo-1502920917128-1aa500764cbd?auto=format&fit=crop&w=1400&q=80', 0, 1
FROM auctions WHERE title = 'Fujifilm X100VI, boxed';

INSERT INTO auction_images (auction_id, image_url, is_primary, display_order)
SELECT id, 'https://images.unsplash.com/photo-1523170335258-f5ed11844a49?auto=format&fit=crop&w=1400&q=80', 1, 0
FROM auctions WHERE title = 'Omega Seamaster, 2018';

INSERT INTO auction_images (auction_id, image_url, is_primary, display_order)
SELECT id, 'https://images.unsplash.com/photo-1524805444758-089113d48a6d?auto=format&fit=crop&w=1400&q=80', 0, 1
FROM auctions WHERE title = 'Omega Seamaster, 2018';

INSERT INTO auction_images (auction_id, image_url, is_primary, display_order)
SELECT id, 'https://images.unsplash.com/photo-1494976388531-d1058494cdd8?auto=format&fit=crop&w=1400&q=80', 1, 0
FROM auctions WHERE title = '1972 Alpine A110 project';

INSERT INTO auction_images (auction_id, image_url, is_primary, display_order)
SELECT id, 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1400&q=80', 0, 1
FROM auctions WHERE title = '1972 Alpine A110 project';

INSERT INTO auction_images (auction_id, image_url, is_primary, display_order)
SELECT id, 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1400&q=80', 1, 0
FROM auctions WHERE title = 'Atelier wool overcoat, size 38';

INSERT INTO auction_images (auction_id, image_url, is_primary, display_order)
SELECT id, 'https://images.unsplash.com/photo-1487222477894-8943e31ef7b2?auto=format&fit=crop&w=1400&q=80', 0, 1
FROM auctions WHERE title = 'Atelier wool overcoat, size 38';

INSERT INTO bids (auction_id, bidder_id, amount, created_at)
SELECT a.id, u.id, 1425.00, DATE_SUB(UTC_TIMESTAMP(6), INTERVAL 2 HOUR)
FROM auctions a
JOIN users u ON u.email = 'admin@winthebid.com'
WHERE a.title = 'Fujifilm X100VI, boxed';

INSERT INTO bids (auction_id, bidder_id, amount, created_at)
SELECT a.id, u.id, 3100.00, DATE_SUB(UTC_TIMESTAMP(6), INTERVAL 3 HOUR)
FROM auctions a
JOIN users u ON u.email = 'admin@winthebid.com'
WHERE a.title = 'Omega Seamaster, 2018';

INSERT INTO notifications (user_id, title, message, type, is_read, related_auction_id, created_at)
SELECT u.id,
    'Sample catalog is live',
    'Two auctions are open for bids and two are scheduled. This note is seed data.',
    'SYSTEM',
    0,
    NULL,
    UTC_TIMESTAMP(6)
FROM users u
WHERE u.email = 'user@winthebid.com';
