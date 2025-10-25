const express = require('express');
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const cors = require('cors');
const cookieParser = require('cookie-parser');
require('dotenv').config();

const app = express();

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true
}));
app.use(express.json());
app.use(cookieParser());

// Database connection pool
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'travel_system',
  waitForConnections: true,
  connectionLimit: 10
});

// JWT Secret
const JWT_SECRET = process.env.JWT_SECRET || 'travel-secret-key-2025';

// Middleware to verify JWT
const authenticateToken = (req, res, next) => {
  const token = req.cookies.token || req.headers.authorization?.split(' ')[1];
  
  if (!token) {
    return res.status(401).json({ message: 'Access denied. No token provided.' });
  }

  try {
    const verified = jwt.verify(token, JWT_SECRET);
    req.user = verified;
    next();
  } catch (error) {
    res.status(403).json({ message: 'Invalid token.' });
  }
};

// ==================== AUTH ROUTES ====================

// Register
app.post('/api/auth/register', async (req, res) => {
  try {
    const { email, fullname, password } = req.body;

    if (!email || !fullname || !password) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    const [existingUsers] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
    if (existingUsers.length > 0) {
      return res.status(400).json({ message: 'User already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const [result] = await pool.query(
      'INSERT INTO users (email, fullname, password) VALUES (?, ?, ?)',
      [email, fullname, hashedPassword]
    );

    res.status(201).json({ 
      message: 'Registration successful',
      userId: result.insertId 
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Login
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    const [users] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
    if (users.length === 0) {
      return res.status(400).json({ message: 'Invalid email or password' });
    }

    const user = users[0];

    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) {
      return res.status(400).json({ message: 'Invalid email or password' });
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, fullname: user.fullname, role: user.role },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.cookie('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      maxAge: 24 * 60 * 60 * 1000
    });

    res.json({
      message: 'Login successful',
      user: {
        id: user.id,
        email: user.email,
        fullname: user.fullname,
        role: user.role
      },
      token
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Logout
app.post('/api/auth/logout', (req, res) => {
  res.clearCookie('token');
  res.json({ message: 'Logout successful' });
});

// Get current user
app.get('/api/auth/me', authenticateToken, async (req, res) => {
  try {
    const [users] = await pool.query(
      'SELECT id, email, fullname, role, created_at FROM users WHERE id = ?',
      [req.user.id]
    );
    
    if (users.length === 0) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json(users[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// ==================== ATTRACTION ROUTES ====================

// Get all attractions
app.get('/api/attractions', async (req, res) => {
  try {
    const { search, category, sort } = req.query;
    let query = `
      SELECT a.*, 
             AVG(r.rating) as avg_rating,
             COUNT(r.id) as review_count
      FROM attractions a
      LEFT JOIN reviews r ON a.id = r.attraction_id
    `;
    
    const params = [];
    const conditions = [];

    if (search) {
      conditions.push('(a.name LIKE ? OR a.detail LIKE ? OR a.location LIKE ?)');
      params.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }

    if (category) {
      conditions.push('a.category = ?');
      params.push(category);
    }

    if (conditions.length > 0) {
      query += ' WHERE ' + conditions.join(' AND ');
    }

    query += ' GROUP BY a.id';

    if (sort === 'rating') {
      query += ' ORDER BY avg_rating DESC';
    } else if (sort === 'price_low') {
      query += ' ORDER BY a.price ASC';
    } else if (sort === 'price_high') {
      query += ' ORDER BY a.price DESC';
    } else {
      query += ' ORDER BY a.id DESC';
    }

    const [attractions] = await pool.query(query, params);
    res.json(attractions);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get attraction by ID
app.get('/api/attractions/:id', async (req, res) => {
  try {
    const [attractions] = await pool.query(`
      SELECT a.*, 
             AVG(r.rating) as avg_rating,
             COUNT(r.id) as review_count
      FROM attractions a
      LEFT JOIN reviews r ON a.id = r.attraction_id
      WHERE a.id = ?
      GROUP BY a.id
    `, [req.params.id]);
    
    if (attractions.length === 0) {
      return res.status(404).json({ message: 'Attraction not found' });
    }

    const [reviews] = await pool.query(`
      SELECT r.*, u.fullname, u.email
      FROM reviews r
      JOIN users u ON r.user_id = u.id
      WHERE r.attraction_id = ?
      ORDER BY r.created_at DESC
    `, [req.params.id]);

    res.json({
      ...attractions[0],
      reviews
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Create attraction
app.post('/api/attractions', authenticateToken, async (req, res) => {
  try {
    const { name, detail, location, coverimage, latitude, longitude, price, category } = req.body;
    
    const [result] = await pool.query(
      `INSERT INTO attractions (name, detail, location, coverimage, latitude, longitude, price, category) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [name, detail, location, coverimage, latitude, longitude, price, category]
    );

    res.status(201).json({
      message: 'Attraction created successfully',
      attractionId: result.insertId
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update attraction
app.put('/api/attractions/:id', authenticateToken, async (req, res) => {
  try {
    const { name, detail, location, coverimage, latitude, longitude, price, category } = req.body;
    
    await pool.query(
      `UPDATE attractions 
       SET name = ?, detail = ?, location = ?, coverimage = ?, 
           latitude = ?, longitude = ?, price = ?, category = ?
       WHERE id = ?`,
      [name, detail, location, coverimage, latitude, longitude, price, category, req.params.id]
    );

    res.json({ message: 'Attraction updated successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete attraction
app.delete('/api/attractions/:id', authenticateToken, async (req, res) => {
  try {
    await pool.query('DELETE FROM attractions WHERE id = ?', [req.params.id]);
    res.json({ message: 'Attraction deleted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// ==================== REVIEW ROUTES ====================

// Create review
app.post('/api/reviews', authenticateToken, async (req, res) => {
  try {
    const { attraction_id, rating, comment } = req.body;
    
    const [existing] = await pool.query(
      'SELECT id FROM reviews WHERE user_id = ? AND attraction_id = ?',
      [req.user.id, attraction_id]
    );

    if (existing.length > 0) {
      return res.status(400).json({ message: 'You already reviewed this attraction' });
    }

    const [result] = await pool.query(
      'INSERT INTO reviews (user_id, attraction_id, rating, comment) VALUES (?, ?, ?, ?)',
      [req.user.id, attraction_id, rating, comment]
    );

    res.status(201).json({
      message: 'Review added successfully',
      reviewId: result.insertId
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// ==================== BOOKING ROUTES ====================

// Get user bookings
app.get('/api/bookings', authenticateToken, async (req, res) => {
  try {
    const [bookings] = await pool.query(`
      SELECT b.*, a.name as attraction_name, a.coverimage, a.location
      FROM bookings b
      JOIN attractions a ON b.attraction_id = a.id
      WHERE b.user_id = ?
      ORDER BY b.booking_date DESC
    `, [req.user.id]);

    res.json(bookings);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Create booking
app.post('/api/bookings', authenticateToken, async (req, res) => {
  try {
    const { attraction_id, booking_date, num_people, total_price } = req.body;
    
    const [result] = await pool.query(
      `INSERT INTO bookings (user_id, attraction_id, booking_date, num_people, total_price, status) 
       VALUES (?, ?, ?, ?, ?, 'pending')`,
      [req.user.id, attraction_id, booking_date, num_people, total_price]
    );

    res.status(201).json({
      message: 'Booking created successfully',
      bookingId: result.insertId
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update booking status
app.patch('/api/bookings/:id/status', authenticateToken, async (req, res) => {
  try {
    const { status } = req.body;
    
    await pool.query(
      'UPDATE bookings SET status = ? WHERE id = ? AND user_id = ?',
      [status, req.params.id, req.user.id]
    );

    res.json({ message: 'Booking status updated successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// ==================== DASHBOARD STATS ====================

app.get('/api/stats', authenticateToken, async (req, res) => {
  try {
    const [attractionCount] = await pool.query('SELECT COUNT(*) as count FROM attractions');
    const [userCount] = await pool.query('SELECT COUNT(*) as count FROM users');
    const [bookingCount] = await pool.query('SELECT COUNT(*) as count FROM bookings');
    const [totalRevenue] = await pool.query('SELECT SUM(total_price) as total FROM bookings WHERE status = "confirmed"');
    
    const [categoryStats] = await pool.query(`
      SELECT category, COUNT(*) as count 
      FROM attractions 
      GROUP BY category
    `);

    const [recentBookings] = await pool.query(`
      SELECT b.*, u.fullname, a.name as attraction_name
      FROM bookings b
      JOIN users u ON b.user_id = u.id
      JOIN attractions a ON b.attraction_id = a.id
      ORDER BY b.created_at DESC
      LIMIT 5
    `);

    res.json({
      totalAttractions: attractionCount[0].count,
      totalUsers: userCount[0].count,
      totalBookings: bookingCount[0].count,
      totalRevenue: totalRevenue[0].total || 0,
      categoryStats,
      recentBookings
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date() });
});

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Travel API Server running on port ${PORT}`);
});