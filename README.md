# Virtual Wellness Backend API

<p align="center">
  <a href="http://nestjs.com/" target="blank"><img src="https://nestjs.com/img/logo-small.svg" width="120" alt="Nest Logo" /></a>
</p>

<p align="center">
  A comprehensive backend API for Virtual Wellness Clinic management system built with NestJS, PostgreSQL, and modern development practices.
</p>

<p align="center">
  <a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/v/@nestjs/core.svg" alt="NPM Version" /></a>
  <a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/l/@nestjs/core.svg" alt="Package License" /></a>
  <a href="https://nodejs.org/" target="_blank"><img src="https://img.shields.io/badge/node-%3E%3D18.0.0-brightgreen.svg" alt="Node.js Version" /></a>
  <a href="https://www.postgresql.org/" target="_blank"><img src="https://img.shields.io/badge/database-PostgreSQL-blue.svg" alt="Database" /></a>
</p>

## 📋 Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Configuration](#configuration)
- [Database Setup](#database-setup)
- [Running the Application](#running-the-application)
- [API Documentation](#api-documentation)
- [Authentication](#authentication)
- [Testing](#testing)
- [Project Structure](#project-structure)
- [Environment Variables](#environment-variables)
- [Deployment](#deployment)
- [Contributing](#contributing)
- [License](#license)

## 🎯 Overview

The Virtual Wellness Backend API is a robust, production-ready backend system designed for managing a virtual wellness clinic. It provides comprehensive functionality for client management, appointment scheduling, data synchronization, and user authentication with a modern, scalable architecture.

## ✨ Features

### Core Functionality
- **Client Management**: Full CRUD operations for client records with search and pagination
- **Appointment Scheduling**: Create, view, update, and cancel appointments with status management
- **Appointment Status Management**: Support for pending, confirmed, cancelled, and completed statuses
- **Advanced Filtering**: Date range filtering, status filtering, and client search
- **Pagination**: Server-side pagination for all list endpoints
- **Data Synchronization**: Automated sync with external mock API every 5 minutes
- **User Authentication**: JWT-based authentication with role-based access
- **Dashboard Analytics**: Comprehensive dashboard with key metrics and recent activity

### Technical Features
- **RESTful API Design**: Clean, consistent API endpoints
- **Database Integration**: PostgreSQL with Sequelize ORM
- **Real-time Sync**: Automated data synchronization with external services
- **Error Handling**: Comprehensive error handling and logging
- **Input Validation**: Request validation using class-validator
- **Security**: JWT authentication, CORS protection, and input sanitization
- **Testing**: Unit tests, integration tests, and e2e tests
- **Documentation**: Complete API documentation with Postman collection

## 🛠 Tech Stack

- **Framework**: [NestJS](https://nestjs.com/) - Progressive Node.js framework
- **Language**: TypeScript - Type-safe JavaScript
- **Database**: PostgreSQL - Robust relational database
- **ORM**: Sequelize - SQL ORM for Node.js
- **Authentication**: JWT (JSON Web Tokens)
- **Validation**: class-validator & class-transformer
- **Testing**: Jest - JavaScript testing framework
- **Documentation**: Postman Collection
- **Scheduling**: @nestjs/schedule - Cron job scheduling

## 📋 Prerequisites

Before running this application, make sure you have the following installed:

- **Node.js** (>= 18.0.0)
- **npm** (>= 8.0.0)
- **PostgreSQL** (>= 13.0)
- **Git**

## 🚀 Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd virtual-wellness-backend/api
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

## ⚙️ Configuration

### Environment Variables

Create a `.env` file in the root directory with the following variables:

```env
# Application
NODE_ENV=development
PORT=4000
CORS_ORIGIN=http://localhost:3000

# Scheduling
SYNC_CRON=*/5 * * * *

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

# Logging
LOG_LEVEL=debug
```

## 🗄️ Database Setup

1. **Install PostgreSQL** and ensure it's running

2. **Create the database**
   ```bash
   # The application will automatically create the database if it doesn't exist
   # Or manually create it:
   createdb virtual-wellness
   ```

3. **Run database migrations** (automatic on startup)

4. **Seed initial data**
   ```bash
   # Seed clients
   npm run seed:clients
   
   # Seed users
   npm run seed:users
   ```

## 🏃‍♂️ Running the Application

### Development Mode
```bash
# Start the application in development mode with hot reload
npm run start:dev
```

### Production Mode
```bash
# Build the application
npm run build

# Start in production mode
npm run start:prod
```

### Other Commands
```bash
# Build the application
npm run build

# Run linting
npm run lint

# Format code
npm run format

# Seed database with sample data
npm run seed:clients
npm run seed:users

# Run specific tests
npm run test:unit
npm run test:e2e
npm run test:cov
```

## 📚 API Documentation

### Base URL
```
http://localhost:4000/api
```

### Authentication
All protected endpoints require a Bearer token in the Authorization header:
```
Authorization: Bearer <your-jwt-token>
```

### Available Endpoints

#### Authentication
- `POST /auth/login` - User login
- `GET /auth/profile` - Get user profile

#### Clients
- `GET /clients?q={search}&page={page}&pageSize={pageSize}` - List clients with search and pagination
- `GET /clients/:id` - Get client by ID
- `POST /clients` - Create new client
- `PATCH /clients/:id` - Update client
- `DELETE /clients/:id` - Delete client

#### Appointments
- `GET /appointments?from={date}&status={status}&page={page}&pageSize={pageSize}` - List appointments with filtering and pagination
- `GET /appointments/:id` - Get appointment by ID with client details
- `POST /appointments` - Create new appointment
- `PATCH /appointments/:id` - Update appointment (scheduledAt, status)
- `POST /appointments/:id/cancel` - Cancel appointment

#### Dashboard
- `GET /dashboard` - Get dashboard summary with metrics and recent activity

#### Sync
- `GET /sync` - Trigger manual sync
- `POST /sync` - Trigger manual sync

### Query Parameters

#### Pagination
- `page` - Page number (default: 1)
- `pageSize` - Items per page (default: 10, max: 100)

#### Filtering
- `q` - Search query for client name/email (clients endpoint)
- `from` - Filter appointments from specific date (ISO 8601 format)
- `status` - Filter appointments by status (pending, confirmed, cancelled)

#### Response Format
All list endpoints return paginated responses with metadata:
```json
{
  "success": true,
  "code": "SUCCESS_CODE",
  "message": "Success message",
  "data": [...],
  "meta": {
    "page": 1,
    "pageSize": 10,
    "total": 100,
    "totalPages": 10
  },
  "traceId": "unique-trace-id"
}
```

### Postman Collection
Import the Postman collection from `postman/virtual-wellness-backend.postman_collection.json` for complete API testing.

## 🔐 Authentication

### Default Users
The system comes with two default users:

**Admin User:**
- Email: `admin@virtualwellness.com`
- Password: `admin123`
- Role: `admin`

**Regular User:**
- Email: `user@virtualwellness.com`
- Password: `user123`
- Role: `user`

### Authentication Flow
1. Login with email and password
2. Receive JWT token
3. Include token in Authorization header for protected endpoints
4. Token expires after 24 hours

## 🧪 Testing

### Run Tests
```bash
# Unit tests
npm run test

# End-to-end tests
npm run test:e2e

# Test coverage
npm run test:cov

# Watch mode
npm run test:watch
```

### Test Structure
- **Unit Tests**: Service and utility function tests
- **Integration Tests**: API endpoint tests
- **E2E Tests**: Complete workflow tests

## 📁 Project Structure

```
src/
├── common/                 # Shared utilities and common code
│   ├── constants/         # Error codes, success codes, messages
│   ├── dto/              # Common DTOs
│   ├── exceptions/       # Global exception filters
│   ├── guards/           # Authentication guards
│   ├── interceptors/     # Response interceptors
│   ├── middleware/       # Custom middleware
│   └── utils/            # Utility functions
├── config/               # Configuration files
├── database/             # Database models and seeders
│   ├── models/          # Sequelize models
│   └── seeders/         # Database seeders
├── features/             # Feature modules
│   ├── auth/            # Authentication module
│   ├── clients/         # Client management
│   ├── appointments/    # Appointment management
│   ├── dashboard/       # Dashboard analytics
│   └── sync/            # Data synchronization
├── main.ts              # Application entry point
└── app.module.ts        # Root module
```

## 🔄 Data Synchronization

The application automatically synchronizes data with an external mock API every 5 minutes. The sync process:

1. Fetches clients from mock server
2. Fetches appointments from mock server
3. Only adds new records (skips existing ones based on externalId)
4. Provides detailed sync statistics
5. Handles errors gracefully
6. Logs all sync operations for monitoring

### Sync Statistics
The sync process returns detailed statistics:
```json
{
  "clientsProcessed": 2,
  "clientsAdded": 0,
  "clientsSkipped": 2,
  "appointmentsProcessed": 2,
  "appointmentsAdded": 0,
  "appointmentsSkipped": 2,
  "errors": []
}
```

### Manual Sync
Trigger manual sync via API endpoints:
```bash
GET /api/sync
POST /api/sync
```

## 🎨 Frontend Integration

### Next.js Frontend
The API is designed to work seamlessly with the Next.js frontend application:

#### Authentication Flow
1. Frontend sends login request to `/auth/login`
2. Backend returns JWT token
3. Frontend stores token and includes in all subsequent requests
4. Backend validates token on protected routes

#### API Integration
- **Base URL**: `http://localhost:4000/api`
- **Authentication**: Bearer token in Authorization header
- **Error Handling**: Consistent error response format
- **Pagination**: Frontend handles pagination with backend metadata

#### Key Frontend Features
- **Client Management**: Search, pagination, and CRUD operations
- **Appointment Scheduling**: Create, edit, cancel appointments
- **Status Management**: Update appointment status (pending, confirmed, cancelled)
- **Dashboard**: Real-time metrics and recent activity
- **Responsive Design**: Mobile-friendly interface

#### Environment Configuration
Frontend environment variables:
```env
NEXT_PUBLIC_API_URL=http://localhost:4000/api
NEXT_PUBLIC_APP_NAME=Virtual Wellness
```

## 🚀 Deployment

### Production Checklist
- [ ] Set `NODE_ENV=production`
- [ ] Use strong JWT secret
- [ ] Configure production database
- [ ] Set up proper CORS origins
- [ ] Configure logging
- [ ] Set up monitoring
- [ ] Configure backup strategy

### Docker Deployment
```dockerfile
# Example Dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY dist ./dist
EXPOSE 4000
CMD ["node", "dist/main"]
```


### Environment-Specific Configuration
- **Development**: Hot reload, detailed logging
- **Testing**: In-memory SQLite database
- **Production**: Optimized build, production database

## 📊 Monitoring and Logging

The application includes comprehensive logging:
- **Request/Response logging** with unique trace IDs
- **Error tracking** with detailed stack traces
- **Performance monitoring** with request timing
- **Sync operation logs** with detailed statistics
- **Authentication logs** for security monitoring
- **Database query logging** in development mode

### Log Levels
- `error`: Critical errors and exceptions
- `warn`: Warning messages and non-critical issues
- `log`: General application logs
- `debug`: Detailed debugging information
- `verbose`: Very detailed logging (development only)

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Development Guidelines
- Follow TypeScript best practices
- Write comprehensive tests
- Update documentation
- Follow the existing code style
- Ensure all tests pass

## 📝 API Examples and Response Format

### Authentication Examples

#### Login Request
```bash
POST /api/auth/login
Content-Type: application/json

{
  "email": "admin@virtualwellness.com",
  "password": "admin123"
}
```

#### Login Response
```json
{
  "success": true,
  "code": "LOGIN_SUCCESS",
  "message": "Login successful",
  "data": {
    "user": {
      "id": 1,
      "email": "admin@virtualwellness.com",
      "role": "admin"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  },
  "traceId": "abc123-def456"
}
```

### Client Management Examples

#### Get Clients with Search and Pagination
```bash
GET /api/clients?q=john&page=1&pageSize=10
Authorization: Bearer <token>
```

#### Clients Response
```json
{
  "success": true,
  "code": "CLIENTS_FETCHED",
  "message": "Clients fetched successfully",
  "data": [
    {
      "id": 1,
      "externalId": "1",
      "name": "John Doe",
      "email": "john@example.com",
      "phone": "1234567890",
      "createdAt": "2025-01-01T00:00:00.000Z",
      "updatedAt": "2025-01-01T00:00:00.000Z"
    }
  ],
  "meta": {
    "page": 1,
    "pageSize": 10,
    "total": 1,
    "totalPages": 1
  },
  "traceId": "abc123-def456"
}
```

### Appointment Management Examples

#### Get Appointments with Filtering
```bash
GET /api/appointments?status=confirmed&from=2025-01-01T00:00:00.000Z&page=1&pageSize=10
Authorization: Bearer <token>
```

#### Appointments Response
```json
{
  "success": true,
  "code": "APPOINTMENTS_FETCHED",
  "message": "Appointments fetched successfully",
  "data": [
    {
      "id": 1,
      "externalId": "a1",
      "clientExternalId": "1",
      "clientId": 1,
      "scheduledAt": "2025-01-15T10:00:00.000Z",
      "status": "confirmed",
      "createdAt": "2025-01-01T00:00:00.000Z",
      "updatedAt": "2025-01-01T00:00:00.000Z",
      "client": {
        "id": 1,
        "externalId": "1",
        "name": "John Doe",
        "email": "john@example.com",
        "phone": "1234567890"
      }
    }
  ],
  "meta": {
    "page": 1,
    "pageSize": 10,
    "total": 1,
    "totalPages": 1
  },
  "traceId": "abc123-def456"
}
```

#### Create Appointment
```bash
POST /api/appointments
Authorization: Bearer <token>
Content-Type: application/json

{
  "clientId": 1,
  "scheduledAt": "2025-01-15T10:00:00.000Z"
}
```

#### Update Appointment
```bash
PATCH /api/appointments/1
Authorization: Bearer <token>
Content-Type: application/json

{
  "scheduledAt": "2025-01-15T11:00:00.000Z",
  "status": "confirmed"
}
```

#### Cancel Appointment
```bash
POST /api/appointments/1/cancel
Authorization: Bearer <token>
```

### Dashboard Example

#### Get Dashboard Data
```bash
GET /api/dashboard
Authorization: Bearer <token>
```

#### Dashboard Response
```json
{
  "success": true,
  "code": "DASHBOARD_FETCHED",
  "message": "Dashboard data fetched successfully",
  "data": {
    "totalClients": 50,
    "totalAppointments": 120,
    "upcomingAppointments": 15,
    "recentClients": [...],
    "recentAppointments": [...]
  },
  "traceId": "abc123-def456"
}
```

### Error Response Examples

#### Validation Error
```json
{
  "success": false,
  "code": "VALIDATION_ERROR",
  "message": "Validation failed",
  "errors": [
    {
      "field": "email",
      "message": "Email is required"
    }
  ],
  "traceId": "abc123-def456"
}
```

#### Not Found Error
```json
{
  "success": false,
  "code": "NOT_FOUND",
  "message": "Appointment not found",
  "traceId": "abc123-def456"
}
```

#### Unauthorized Error
```json
{
  "success": false,
  "code": "UNAUTHORIZED",
  "message": "Invalid or expired token",
  "traceId": "abc123-def456"
}
```

## 🔧 Troubleshooting

### Common Issues

**Database Connection Issues:**
- Verify PostgreSQL is running
- Check database credentials
- Ensure database exists

**Authentication Issues:**
- Verify JWT secret is set
- Check token expiration
- Ensure user exists in database

**Sync Issues:**
- Check mock server URL
- Verify network connectivity
- Check sync logs

## 📞 Support

For support and questions:
- Create an issue in the repository
- Check the troubleshooting section
- Review the API documentation

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- [NestJS](https://nestjs.com/) - The progressive Node.js framework
- [Sequelize](https://sequelize.org/) - The database ORM
- [PostgreSQL](https://www.postgresql.org/) - The database system
- [Jest](https://jestjs.io/) - The testing framework

---

<p align="center">
  Made using NestJS
</p>