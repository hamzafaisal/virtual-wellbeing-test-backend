# Virtual Wellness Backend API

A NestJS backend API for Virtual Wellness Clinic management system.

## 🛠 Tech Stack

- **Framework**: NestJS
- **Language**: TypeScript
- **Database**: PostgreSQL
- **ORM**: Sequelize
- **Authentication**: JWT
- **Validation**: class-validator
- **Testing**: Jest
- **Scheduling**: @nestjs/schedule

## 📋 Prerequisites

- Node.js (>= 18.0.0)
- PostgreSQL (>= 13.0)
- npm

## 🚀 Setup

1. **Install dependencies**
```bash
   npm install
```

2. **Create environment file**
```bash
   cp .env.example .env
   ```

## ⚙️ Environment Variables

Update `.env` file with your configuration:

```env
# Application
NODE_ENV=development
PORT=4000
CORS_ORIGIN=http://localhost:3000

# Authentication
JWT_SECRET=your-super-secret-jwt-key-change-in-production

# External API
MOCK_SERVER_URL=https://8c836d59-ec97-444a-b3b0-1e94820d36a8.mock.pstmn.io

# Database (PostgreSQL)
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=root1234
DB_NAME=virtual-wellness
DATABASE_URL=postgres://postgres:root1234@localhost:5432/virtual-wellness
```

## 🗄️ Database Setup

1. **Create PostgreSQL database optional**
   ```bash
   createdb virtual-wellness
   ```

2. **Seed initial data**
```bash
   npm run seed:clients
   npm run seed:users
   ```

## 🏃‍♂️ Running the Application

```bash
# Development mode
npm run start:dev

# Production mode
npm run build
npm run start:prod

# Testing
npm run test
npm run test:e2e
```

## 📚 API Documentation

**Base URL**: `http://localhost:4000/api`

**Authentication**: Use Bearer token in Authorization header
```
Authorization: Bearer <your-jwt-token>
```

**API Testing**: Import Postman collection from `postman/virtual-wellness-backend.postman_collection.json`

## 🔐 Authentication

**Default Users:**
- Admin: `admin@virtualwellness.com` / `admin123`
- User: `user@virtualwellness.com` / `user123`