-- Connect to the ground booking database
\c ground_booking;

-- Insert sample facilities
INSERT INTO facilities (name, type, description, capacity, location, image_url, is_available, price_per_hour, features, created_at, updated_at) 
VALUES 
    ('Main Football Ground', 'Football Field', 'Professional-grade football field with natural grass', 22, 'North Campus Sports Complex', 'https://images.unsplash.com/photo-1529900748604-07564a03e7a6', true, 500.00, '["Natural Grass", "Floodlights", "Changing Rooms", "Scoreboards"]', NOW(), NOW()),
    
    ('Mini Football Ground', 'Football Field', 'Five-a-side football ground with artificial turf', 10, 'South Campus Recreation Area', 'https://images.unsplash.com/photo-1574629810360-7efbbe195018', true, 300.00, '["Artificial Turf", "Floodlights", "Boundary Nets"]', NOW(), NOW()),
    
    ('Indoor Basketball Court A', 'Basketball Court', 'Premium indoor basketball court with wooden flooring', 20, 'Central Sports Hall', 'https://images.unsplash.com/photo-1546519638-68e109498ffc', true, 400.00, '["Air Conditioned", "Wooden Flooring", "Electronic Scoreboard", "Bleacher Seating"]', NOW(), NOW()),
    
    ('Outdoor Basketball Court', 'Basketball Court', 'Outdoor basketball court with rubber surface', 20, 'East Campus Outdoor Courts', 'https://images.unsplash.com/photo-1519861531473-9200262188bf', true, 200.00, '["Rubber Surface", "Floodlights", "Multiple Hoops"]', NOW(), NOW()),
    
    ('Tennis Court Complex', 'Tennis Courts', 'Six professional clay tennis courts', 24, 'West Campus Tennis Club', 'https://images.unsplash.com/photo-1622279457486-62dcc4a431d6', true, 350.00, '["Clay Courts", "Net Posts", "Line Markings", "Seating Area"]', NOW(), NOW()),
    
    ('Hard Court Tennis', 'Tennis Courts', 'Two hard court tennis courts with lighting', 8, 'Main Campus Recreation Center', 'https://images.unsplash.com/photo-1554068865-24cecd4e34b8', true, 250.00, '["Hard Court Surface", "Floodlights", "Practice Wall"]', NOW(), NOW()),
    
    ('Olympic Swimming Pool', 'Swimming Pool', '50-meter Olympic-size swimming pool', 100, 'Aquatic Center', 'https://images.unsplash.com/photo-1576610616656-d3aa5d1f4534', true, 600.00, '["8 Lanes", "Heated Water", "Starting Blocks", "Spectator Seating", "Changing Rooms"]', NOW(), NOW()),
    
    ('Training Pool', 'Swimming Pool', '25-meter training pool with diving area', 50, 'Aquatic Center', 'https://images.unsplash.com/photo-1519315901367-f34ff9154487', true, 400.00, '["4 Lanes", "Diving Board", "Heated Water", "Changing Rooms"]', NOW(), NOW()),
    
    ('Cricket Ground', 'Football Field', 'Full-size cricket ground with turf wicket', 22, 'South Campus Cricket Oval', 'https://images.unsplash.com/photo-1540747913346-19e32dc3e97e', true, 550.00, '["Turf Wicket", "Practice Nets", "Pavilion", "Scoreboard"]', NOW(), NOW()),
    
    ('Multi-Purpose Hall', 'Basketball Court', 'Indoor hall for badminton, volleyball, and basketball', 40, 'Recreation Complex Block B', 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48', true, 450.00, '["Multi-Sport", "Air Conditioned", "Equipment Storage", "Bleachers"]', NOW(), NOW())
ON CONFLICT DO NOTHING;

-- Display inserted facilities
SELECT id, name, type, capacity, location, price_per_hour FROM facilities ORDER BY id;
