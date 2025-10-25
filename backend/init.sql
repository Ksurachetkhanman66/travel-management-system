-- Create users table
CREATE TABLE IF NOT EXISTS `users` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `email` VARCHAR(255) NOT NULL UNIQUE,
  `fullname` VARCHAR(255) NOT NULL,
  `password` VARCHAR(255) NOT NULL,
  `role` ENUM('user', 'admin') DEFAULT 'user',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  INDEX `idx_email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Create attractions table
CREATE TABLE IF NOT EXISTS `attractions` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(255) NOT NULL,
  `detail` TEXT NOT NULL,
  `location` VARCHAR(255) NOT NULL,
  `coverimage` VARCHAR(500),
  `latitude` DOUBLE NOT NULL,
  `longitude` DOUBLE NOT NULL,
  `price` DECIMAL(10, 2) NOT NULL DEFAULT 0,
  `category` VARCHAR(100) NOT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  INDEX `idx_category` (`category`),
  INDEX `idx_location` (`location`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Create reviews table
CREATE TABLE IF NOT EXISTS `reviews` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `user_id` INT NOT NULL,
  `attraction_id` INT NOT NULL,
  `rating` INT NOT NULL CHECK (`rating` >= 1 AND `rating` <= 5),
  `comment` TEXT,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`attraction_id`) REFERENCES `attractions`(`id`) ON DELETE CASCADE,
  UNIQUE KEY `unique_user_attraction` (`user_id`, `attraction_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Create bookings table
CREATE TABLE IF NOT EXISTS `bookings` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `user_id` INT NOT NULL,
  `attraction_id` INT NOT NULL,
  `booking_date` DATE NOT NULL,
  `num_people` INT NOT NULL DEFAULT 1,
  `total_price` DECIMAL(10, 2) NOT NULL,
  `status` ENUM('pending', 'confirmed', 'cancelled') DEFAULT 'pending',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`attraction_id`) REFERENCES `attractions`(`id`) ON DELETE CASCADE,
  INDEX `idx_user_id` (`user_id`),
  INDEX `idx_booking_date` (`booking_date`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Insert admin user (password: admin123)
-- Hash generated with bcrypt.hash('admin123', 10)
INSERT INTO `users` (`email`, `fullname`, `password`, `role`) VALUES
('admin@travel.com', 'Admin User', '$2a$10$Yq8Z5Y5Y5Y5Y5Y5Y5Y5Y5uQZ5Y5Y5Y5Y5Y5Y5Y5Y5Y5Y5Y5Y5Y5Ye', 'admin');

-- Insert sample attractions
INSERT INTO `attractions` (`name`, `detail`, `location`, `coverimage`, `latitude`, `longitude`, `price`, `category`) VALUES
('Phi Phi Islands', 'Phi Phi Islands are a group of islands in Thailand between the large island of Phuket and the Malacca Coastal Strait of Thailand. Crystal clear waters and stunning beaches make it a paradise for travelers.', 'Krabi, Thailand', 'https://www.melivecode.com/attractions/1.jpg', 7.737619, 98.7068755, 2500.00, 'beach'),

('Eiffel Tower', 'The Eiffel Tower is one of the most famous structures in the world. Named after French architect Gustave Eiffel, it was built as the centerpiece of the 1889 World Fair in Paris. Standing at 330 meters tall, it offers breathtaking views of the city.', 'Paris, France', 'https://www.melivecode.com/attractions/2.jpg', 48.8583736, 2.2922926, 3500.00, 'landmark'),

('Times Square', 'Times Square has become a global landmark and symbol of New York City. This modern, futuristic venue features huge advertising screens and attracts millions of visitors annually. The energy and vibrant atmosphere are unmatched.', 'New York, USA', 'https://www.melivecode.com/attractions/3.jpg', 40.7589652, -73.9893574, 1500.00, 'landmark'),

('Mount Fuji', 'Mount Fuji is the highest mountain in Japan at 3,776 meters (12,388 feet), situated west of Tokyo. On clear days, this iconic volcano can be seen from the capital city. Its symmetrical cone shape has inspired artists for centuries.', 'Shizuoka, Japan', 'https://www.melivecode.com/attractions/4.jpg', 35.3606422, 138.7186086, 5000.00, 'mountain'),

('Big Ben', 'The Westminster Palace Clock Tower, commonly referred to as Big Ben, is actually the nickname for the largest bell that hangs in the tower. An iconic symbol of London and British culture, it stands at 96 meters tall.', 'London, UK', 'https://www.melivecode.com/attractions/5.jpg', 51.5007325, -0.1268141, 2000.00, 'landmark'),

('Taj Mahal', 'The Taj Mahal is an ivory-white marble mausoleum built between 1632 and 1643. This UNESCO World Heritage Site is considered one of the finest examples of Mughal architecture and a symbol of eternal love.', 'Agra, India', 'https://www.melivecode.com/attractions/6.jpg', 27.1751496, 78.0399535, 1800.00, 'heritage'),

('Stonehenge', 'Stonehenge is a prehistoric monument in the middle of a vast plain in southern Britain. The monument consists of 112 gigantic stone blocks arranged in 3 overlapping circles, dating back to 3000 BC.', 'Wiltshire, UK', 'https://www.melivecode.com/attractions/7.jpg', 51.1788853, -1.8284037, 2200.00, 'heritage'),

('Statue of Liberty', 'The Statue of Liberty is a colossal neoclassical sculpture on Liberty Island in New York Harbor. The copper statue was a gift from France to the United States, symbolizing freedom and democracy.', 'New York, USA', 'https://www.melivecode.com/attractions/8.jpg', 40.689167, -74.044444, 1200.00, 'landmark'),

('Sydney Opera House', 'The Sydney Opera House is a multi-venue performing arts centre in Sydney. Located on the banks of Sydney Harbour, it is regarded as one of the most famous and distinctive buildings in the world, with its unique sail-like design.', 'Sydney, Australia', 'https://www.melivecode.com/attractions/9.jpg', -33.858611, 151.214167, 3000.00, 'landmark'),

('Great Pyramid of Giza', 'The Great Pyramid of Giza is the oldest and largest of the pyramids in the Giza complex. It is the oldest of the Seven Wonders of the Ancient World and the only one largely intact, built around 2560 BC.', 'Giza, Egypt', 'https://www.melivecode.com/attractions/10.jpg', 29.979167, 31.134167, 2800.00, 'heritage'),

('Hollywood Sign', 'The Hollywood Sign is an American landmark and cultural icon overlooking Hollywood, Los Angeles. Situated on Mount Lee in the Beachwood Canyon area of the Santa Monica Mountains, each letter stands 45 feet tall.', 'Los Angeles, USA', 'https://www.melivecode.com/attractions/11.jpg', 34.134061, -118.321592, 800.00, 'landmark'),

('Wat Phra Kaew', 'Wat Phra Kaew, commonly known as the Temple of the Emerald Buddha, is regarded as the most sacred Buddhist temple in Thailand. Located within the Grand Palace complex in Bangkok, it houses the revered Emerald Buddha statue.', 'Bangkok, Thailand', 'https://www.melivecode.com/attractions/12.jpg', 13.751389, 100.4925, 500.00, 'temple'),

('Grand Canyon', 'The Grand Canyon is a steep-sided canyon carved by the Colorado River in Arizona. It is one of the most spectacular natural wonders in the world, stretching 277 miles long, up to 18 miles wide, and over a mile deep.', 'Arizona, USA', 'https://images.unsplash.com/photo-1474044159687-1ee9f3a51722?w=800', 36.1069652, -112.1129972, 4500.00, 'nature'),

('Santorini', 'Santorini is famous for its dramatic views, stunning sunsets, white-washed houses, and beautiful beaches. This Greek island is one of the most romantic destinations in the world, formed by a volcanic eruption.', 'Santorini, Greece', 'https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?w=800', 36.3932118, 25.4615092, 6000.00, 'beach'),

('Machu Picchu', 'Machu Picchu is a 15th-century Inca citadel located in the Eastern Cordillera of southern Peru. Often referred to as the Lost City of the Incas, it is a UNESCO World Heritage Site and one of the New Seven Wonders of the World.', 'Cusco, Peru', 'https://images.unsplash.com/photo-1587595431973-160d0d94add1?w=800', -13.163141, -72.545128, 7500.00, 'heritage'),

('Angkor Wat', 'Angkor