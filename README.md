# 🌍 Travel Management System

ระบบจัดการสถานที่ท่องเที่ยวแบบครบวงจร พร้อม Backend API, Database และ Frontend

## 📋 Features

### 🔐 Authentication
- ✅ User Registration & Login
- ✅ JWT Token Authentication
- ✅ Role-based Access Control (Admin/User)

### 🗺️ Attractions Management
- ✅ Browse all travel destinations
- ✅ Search and filter by category
- ✅ View details with map coordinates
- ✅ CRUD operations (Admin only)

### ⭐ Reviews & Ratings
- ✅ Rate attractions (1-5 stars)
- ✅ Write reviews
- ✅ View average ratings

### 📅 Booking System
- ✅ Book travel packages
- ✅ Manage bookings
- ✅ View booking history
- ✅ Track booking status

### 📊 Dashboard
- ✅ Statistics overview
- ✅ Revenue tracking
- ✅ Category analytics
- ✅ Recent bookings

## 🛠️ Tech Stack

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MySQL** - Database
- **JWT** - Authentication
- **bcryptjs** - Password hashing

### Frontend
- **React** - UI library
- **Tailwind CSS** - Styling
- **Lucide Icons** - Icons

### DevOps
- **Docker** - Containerization
- **Docker Compose** - Multi-container orchestration

## 📁 Project Structure

```
travel-management-system/
├── backend/
│   ├── index.js           # API Server
│   ├── init.sql           # Database Schema
│   ├── package.json       # Dependencies
│   ├── Dockerfile         # Docker Config
│   └── .env               # Environment Variables
├── docker-compose.yml     # Docker Compose Config
├── .env                   # Root Environment Variables
├── .gitignore
└── README.md
```

## 🚀 Quick Start

### Prerequisites
- Docker & Docker Compose installed
- Git installed
- Node.js 18+ (for local development)

### Installation

1. **Clone the repository**
```bash
git clone https://github.com/your-username/travel-management-system.git
cd travel-management-system
```

2. **Configure environment variables**
```bash
# Edit .env file with your settings
# Default values are already set for development
```

3. **Start all services**
```bash
docker-compose up -d
```

4. **Check services status**
```bash
docker-compose ps
```

### 🌐 Access URLs

- **API Backend:** http://localhost:5000
- **API Health Check:** http://localhost:5000/health
- **phpMyAdmin:** http://localhost:8080
  - Username: `travel_user`
  - Password: `TravelPass@2025`

### 👤 Demo Account

```
Email: admin@travel.com
Password: admin123
```

## 📚 API Documentation

### Authentication Endpoints

#### Register
```http
POST /api/auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "fullname": "John Doe",
  "password": "password123"
}
```

#### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "admin@travel.com",
  "password": "admin123"
}
```

### Attractions Endpoints

#### Get All Attractions
```http
GET /api/attractions?search=beach&category=beach&sort=rating
```

#### Get Attraction by ID
```http
GET /api/attractions/:id
```

#### Create Attraction (Admin)
```http
POST /api/attractions
Authorization: Bearer {token}
Content-Type: application/json

{
  "name": "Attraction Name",
  "detail": "Description",
  "location": "Location",
  "coverimage": "https://...",
  "latitude": 0.0,
  "longitude": 0.0,
  "price": 1000.00,
  "category": "beach"
}
```

#### Update Attraction (Admin)
```http
PUT /api/attractions/:id
Authorization: Bearer {token}
```

#### Delete Attraction (Admin)
```http
DELETE /api/attractions/:id
Authorization: Bearer {token}
```

### Booking Endpoints

#### Get User Bookings
```http
GET /api/bookings
Authorization: Bearer {token}
```

#### Create Booking
```http
POST /api/bookings
Authorization: Bearer {token}
Content-Type: application/json

{
  "attraction_id": 1,
  "booking_date": "2025-12-01",
  "num_people": 2,
  "total_price": 5000.00
}
```

### Dashboard Endpoints

#### Get Statistics
```http
GET /api/stats
Authorization: Bearer {token}
```

## 🗄️ Database Schema

### Tables

1. **users** - User accounts
2. **attractions** - Travel destinations
3. **reviews** - User reviews and ratings
4. **bookings** - Travel bookings

## 🐳 Docker Commands

### Start services
```bash
docker-compose up -d
```

### Stop services
```bash
docker-compose down
```

### View logs
```bash
docker-compose logs -f
docker-compose logs -f api  # API logs only
```

### Restart services
```bash
docker-compose restart
```

### Rebuild containers
```bash
docker-compose up -d --build
```

### Remove all data (WARNING!)
```bash
docker-compose down -v
```

## 💻 Local Development

### Backend Development

```bash
cd backend
npm install
npm run dev  # Start with nodemon
```

### Environment Variables

Create `backend/.env`:
```bash
NODE_ENV=development
PORT=5000
DB_HOST=localhost
DB_USER=travel_user
DB_PASSWORD=TravelPass@2025
DB_NAME=travel_system
JWT_SECRET=your-secret-key
```

## 📦 Categories

- 🏖️ **beach** - Beach destinations
- ⛰️ **mountain** - Mountain areas
- 🏛️ **landmark** - Famous landmarks
- 🏰 **heritage** - World heritage sites
- ⛩️ **temple** - Religious temples
- 🌳 **nature** - Natural wonders

## 🔒 Security Features

- ✅ JWT token authentication
- ✅ Password hashing with bcrypt
- ✅ HTTP-only cookies
- ✅ CORS protection
- ✅ SQL injection prevention
- ✅ Input validation

## 🧪 Testing

### Test API with curl

```bash
# Health check
curl http://localhost:5000/health

# Get attractions
curl http://localhost:5000/api/attractions

# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@travel.com","password":"admin123"}'
```

## 🚨 Troubleshooting

### Port already in use
```bash
# Check what's using the port
netstat -ano | findstr :5000
netstat -ano | findstr :3306
netstat -ano | findstr :8080

# Kill the process or change port in .env
```

### Database connection error
```bash
# Check if MySQL container is running
docker-compose ps

# Check MySQL logs
docker-compose logs mysql

# Restart MySQL
docker-compose restart mysql
```

### Can't login with admin account
The admin password needs to be hashed. Run this in Node.js:
```javascript
const bcrypt = require('bcryptjs');
console.log(bcrypt.hashSync('admin123', 10));
```

## 📝 License

MIT License

## 👨‍💻 Author

Your Name - DIT312 Project

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📞 Support

If you have any questions, please open an issue on GitHub.

---

**Happy Traveling! 🌍✈️**