# EventFlow

A comprehensive event management platform built with modern technologies in a monorepo structure. EventFlow provides a complete solution for managing events, speakers, layouts, and user registrations with advanced features like VIP access control, flexible page layouts, and robust authentication.

## 🚀 Tech Stack

### Backend
- **Node.js** with **TypeScript** for type-safe server-side development
- **Express.js** framework with structured routing and middleware
- **MongoDB** with **Mongoose** ODM for flexible data modeling
- **JWT Authentication** with bcrypt password hashing
- **Zod** for request validation and type safety
- **CORS** and **Helmet** for security
- **Pino** for structured logging
- **Docker** for containerized development and deployment

### Frontend
- **React 19** with **TypeScript** for modern component development
- **Vite** for fast development and optimized builds
- **Tailwind CSS** for utility-first styling
- **Axios** for API communication
- **React Router** for client-side navigation
- **Font Awesome** for scalable vector icons
- **Docker** for containerized development and deployment

### Database
- **MongoDB** for flexible document storage
- **Advanced aggregation pipelines** for data population
- **Indexed collections** for optimized queries
- **Validation schemas** for data integrity

## 🏗️ Architecture Features

### Backend Architecture
- **DAO Pattern**: Clean separation of data access logic
- **Controller Pattern**: Organized API endpoint handlers
- **Validation Layer**: Zod schemas for request validation
- **Authentication Middleware**: JWT-based auth with user context
- **Error Handling**: Comprehensive error logging and responses
- **Database Seeding**: Automated data initialization

### API Features
- **RESTful Design**: Standard HTTP methods and status codes
- **Data Populations**: Aggregated queries for related data
- **Field Projection**: Optimized queries with selective field returns
- **VIP Access Control**: Role-based access to premium content
- **Request Validation**: Type-safe request handling with Zod

### Development Tools
- **ESLint**: Code quality and style enforcement across all packages
- **TypeScript**: Strong typing for all packages (shared, backend, frontend)
- **Jest**: Unit and integration testing framework
- **Turbo**: Task orchestration and caching for monorepo

## 🛠️ Setup & Development

### Prerequisites
- Node.js 18+ 
- pnpm 9+
- Docker & Docker Compose

### Installation

0. **Install pnpm for workspace and monorepo management**
   ```bash
   npm install -g pnpm
   ```

1. **Install dependencies for all workspaces**
   ```bash
   pnpm run install:all
   ```

2. **Set up environment variables**
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

### Development

**Start hybrid development mode (recommended for hot reloading):**
```bash
pnpm run dev:hybrid
```

**Start both frontend and backend in development mode:**
```bash
pnpm run dev
```

**Start services individually:**

# Backend only (runs on http://localhost:5000)
```bash
pnpm run dev:backend
```

# Frontend only (runs on http://localhost:3000)
```bash
pnpm run dev:frontend
```

# MongoDB only in Docker (runs on http://localhost:27017)
```bash
pnpm run docker:mongo
```

**Local development with separate database:**
```bash
# First start MongoDB
pnpm run docker:mongo

# Then start apps locally
pnpm run dev:local
```

### Building

**Build both projects:**
```bash
pnpm run build
```

**Build individually:**
```bash
pnpm run build:backend
pnpm run build:frontend
```

### Production

**Start the production server:**
```bash
pnpm start
```

## 🌐 API Endpoints

### Authentication Endpoints
- `POST /api/v1/auth/signup` - User registration with validation
- `POST /api/v1/auth/login` - User authentication with JWT

### Events API
- `GET /api/v1/events` - Get all events (supports field projection)
  - Query params: `?projection=id,title,date` (custom fields)
  - Query params: `?view=list` (list view)
  - Query params: `?date-from=2025-09-10` (filtering)
- `GET /api/v1/events/:id` - Get single event with populated layout and speakers (optional authenticated)
- `POST /api/v1/events` - Create new event (authenticated)
- `PUT /api/v1/events/:id` - Update event (authenticated)
- `DELETE /api/v1/events/:id` - Delete event (authenticated)

### Speakers API
- `GET /api/v1/speakers` - Get all speakers
- `GET /api/v1/speakers/:id` - Get single speaker

### Layouts API
- `GET /api/v1/layouts` - Get all event layouts
- `GET /api/v1/layouts/:id` - Get single layout with components

### Registrations API
- `POST /api/v1/registrations` - Create event registration (authenticated)

### Users API
- `GET /api/v1/users` - Get all users
- `GET /api/v1/users/:id` - Get single user

### Health & Utilities
- `GET /api/v1/health` - API health check

## 🔧 Available Scripts

### Root Level
- `pnpm run dev` - Start both frontend and backend in development
- `pnpm run build` - Build both projects
- `pnpm start` - Start production server
- `pnpm test` - Run tests for both projects
- `pnpm run lint` - Lint both projects
- `pnpm run type-check` - TypeScript type checking

### Backend Scripts
- `pnpm run dev:backend` - Start backend in development mode
- `pnpm run build:backend` - Build backend
- `pnpm run start` - Start production backend server

### Frontend Scripts
- `pnpm run dev:frontend` - Start frontend development server
- `pnpm run build:frontend` - Build frontend for production
- `pnpm run preview` - Preview production build

## � Docker Development

### Prerequisites
- Docker and Docker Compose installed on your system

### Docker Commands

| Command | Description |
|---------|-------------|
| `pnpm run dev:hybrid` | Start MongoDB in Docker + local apps with hot reloading (recommended) |
| `pnpm run dev:hybrid:stop` | Stop MongoDB Docker container |
| `pnpm run dev:local` | Start both apps locally (requires MongoDB running separately) |
| `pnpm run docker:dev` | Start all services in Docker (development mode) |
| `pnpm run docker:dev:detached` | Start all services in Docker in background mode |
| `pnpm run docker:backend` | Start only backend + MongoDB in Docker |
| `pnpm run docker:backend:detached` | Start backend + MongoDB in Docker in background |
| `pnpm run docker:mongo` | Start only MongoDB in Docker (detached) |
| `pnpm run docker:mongo:stop` | Stop MongoDB Docker container |
| `pnpm run docker:prod` | Start production build in Docker |
| `pnpm run docker:prod:detached` | Start production build in Docker in background |
| `pnpm run docker:frontend` | Start only frontend in Docker |
| `pnpm run docker:stop` | Stop all development services |
| `pnpm run docker:stop:backend` | Stop backend and MongoDB services |
| `pnpm run docker:stop:frontend` | Stop frontend profile services |
| `pnpm run docker:stop:prod` | Stop production services |
| `pnpm run docker:clean` | Clean development environment (remove containers and volumes) |
| `pnpm run docker:clean:prod` | Clean production environment (remove containers and volumes) |
| `pnpm run docker:logs` | View development logs |
| `pnpm run docker:logs:prod` | View production logs |
| `pnpm run docker:mongo:admin` | Start MongoDB admin interface |

### Recommended Development Workflow

**For the best development experience with hot reloading:**
```bash
# Start hybrid mode (MongoDB in Docker + local apps)
pnpm run dev:hybrid

# Stop when done (Ctrl+C to stop apps, then stop MongoDB)
pnpm run dev:hybrid:stop
```

### Docker Services
- **Backend API:** http://localhost:5000
- **Frontend:** http://localhost:3000  
- **MongoDB:** http://localhost:27017

### Environment Configuration
Create a `.env` file with the following variables:
```env
# Backend Configuration
NODE_ENV=development
BACKEND_PORT=5000
RUN_SEED=true
JWT_SECRET=your-secure-jwt-secret
JWT_EXPIRES_IN=1d

# MongoDB Configuration
MONGODB_URL=mongodb://admin:password123@mongodb:27017/eventflow?authSource=admin
MONGO_INITDB_ROOT_USERNAME=admin
MONGO_INITDB_ROOT_PASSWORD=password123
MONGO_INITDB_DATABASE=eventflow
MONGODB_PORT=27017

# Frontend Configuration
VITE_API_BASE_URL=http://localhost:5000
```

## 💡 Stack and Library Choices

### Backend Technology Decisions

#### **Node.js + TypeScript**
- **Why**: Full-stack JavaScript with strong typing for maintainability
- **Benefits**: Shared types between frontend/backend, excellent ecosystem
- **Trade-off**: Single-threaded, but suitable for I/O-heavy operations

#### **Express.js Framework**
- **Why**: Mature, lightweight, and highly extensible
- **Benefits**: Excellent middleware ecosystem, simple routing
- **Alternative considered**: Fastify (faster but smaller ecosystem)

#### **MongoDB + Mongoose**
- **Why**: Flexible schema, excellent for rapid development
- **Benefits**: Document-based storage perfect for event data structures
- **Trade-off**: Less strict than SQL, but more flexible for evolving schemas

#### **JWT Authentication**
- **Why**: Stateless, scalable authentication
- **Benefits**: Works well with microservices, client-side storage
- **Security**: Implemented with secure secret rotation and expiration

#### **Zod Validation**
- **Why**: TypeScript-first schema validation
- **Benefits**: Type inference, runtime validation, excellent error messages
- **Alternative**: Joi (more mature but less TypeScript integration)

#### **Pino Logging**
- **Why**: High-performance structured logging
- **Benefits**: JSON output, excellent performance, great ecosystem
- **Use case**: Production-ready logging with structured data

### Frontend Technology Decisions

#### **React 19 + TypeScript**
- **Why**: Latest React with concurrent features and strong typing
- **Benefits**: Component reusability, excellent developer experience
- **Modern features**: Automatic batching, concurrent rendering

#### **Vite Build Tool**
- **Why**: Extremely fast development builds
- **Benefits**: Hot module replacement, optimized production builds
- **Alternative**: Create React App (slower but more conventional)

#### **Tailwind CSS**
- **Why**: Utility-first CSS for rapid development
- **Benefits**: Consistent design system, excellent performance
- **Trade-off**: Steeper learning curve but more maintainable

## 🔄 Key Decisions and Trade-offs

#### **Monorepo Structure**
- **Decision**: Single repository for frontend and backend with Turborepo and pnpm workspaces
- **Benefits**: Shared types, coordinated releases, simplified development, efficient dependency management
- **Trade-off**: Larger repository but easier dependency management and code sharing
- **Tools**: Turborepo for task orchestration and caching, pnpm for fast and efficient package management
- **Structure**: 
  ```
  root/
    apps/
      frontend/   # React, Vite, Tailwind
      backend/    # Node, Express, MongoDB
    packages/
      shared/     # Shared TS types, utils
    turbo.json    # Turborepo configuration
    pnpm-workspace.yaml  # pnpm workspace configuration
  ```

#### **DAO Pattern Implementation**
- **Decision**: Data Access Object pattern for database operations
- **Benefits**: Clean separation of concerns, testable data layer
- **Implementation**: Centralized database logic with consistent interfaces

#### **Request Validation**
- **Decision**: Zod schemas for all API endpoints
- **Benefits**: Type safety, consistent error messages, runtime validation
- **Performance**: Minimal overhead with excellent developer experience

#### **Event Registration**
- **Decision**: Reference-based approach using `eventId` and `userId` instead of embedded documents
- **Benefits**: 
  - **Data Consistency**: Single source of truth for user and event data
  - **Storage Efficiency**: Minimal data duplication across registrations
  - **Easy Updates**: Changes to user profiles or event details reflect automatically
  - **Referential Integrity**: Mongoose refs enable population and validation
  - **Scalability**: Smaller registration documents improve query performance
- **Trade-off**: Requires additional queries/population for complete data, but maintains data integrity

#### **Authentication Strategy**
- **Decision**: JWT-based authentication with optional authentication middleware
- **Implementation**: 
  - **Required Authentication**: Standard JWT verification for protected endpoints
  - **Optional Authentication**: `optionalAuthentication` middleware that adds user context when token is present but doesn't reject unauthenticated requests
  - **Security**: bcrypt password hashing, secure JWT secret management
- **Benefits**:
  - **Flexible Access**: Public endpoints can show different content for authenticated vs anonymous users
  - **Enhanced UX**: Logged-in users see personalized data without blocking public access
  - **VIP Features**: Authenticated VIP users get access to premium content

## 🚀 Future Improvements

### Authentication Enhancements
- **OAuth Integration**: Auth0, Google, GitHub social login
- **Multi-factor Authentication**: SMS, email, or authenticator app
- **Role-based Permissions**: More granular access control system
- **Session Management**: Redis-based session storage for scaling

### Feature Expansions
- **Payment Integration**: Stripe/PayPal for event registration payments
- **Email Notifications**: Event reminders, registration confirmations
- **Search & Filtering**: Elasticsearch for advanced event discovery
- **Calendar Integration**: iCal export, Google Calendar sync

### Performance Optimizations
- **Caching Layer**: Redis for frequently accessed data
- **CDN Integration**: CloudFront for static asset delivery
- **Database Indexing**: Advanced MongoDB indexing strategies
- **Rate Limiting**: API throttling and abuse prevention

### DevOps & Monitoring
- **CI/CD Pipeline**: GitHub Actions or GitLab CI
- **Monitoring**: Prometheus + Grafana for metrics
- **Error Tracking**: Sentry for production error monitoring
- **Health Checks**: Comprehensive application health monitoring

### Testing Strategy
- **Unit Testing**: Jest for business logic testing
- **Integration Testing**: Supertest for API endpoint testing
- **E2E Testing**: Playwright for full user journey testing
- **Load Testing**: K6 for performance validation

### Frontend
- **Global State Management**: Redux Toolkit or Zustand for complex state management
- **Form Management**: React Hook Form with Zod validation for complex forms
- **Data Fetching**: TanStack Query (React Query) for server state management and caching
- **Internationalization**: React-i18next for multi-language support
- **Theme System**: Dark/light mode
- **Accessibility**: ARIA compliance and screen reader optimization

## 📈 Scalability Considerations

### Database Scaling
- **Read Replicas**: MongoDB replica sets for read scaling
- **Sharding**: Horizontal partitioning for large datasets
- **Connection Pooling**: Optimized database connection management

### Application Scaling
- **Horizontal Scaling**: Multiple application instances
- **Load Balancing**: NGINX or AWS Application Load Balancer
- **Microservices**: Split into focused service domains
- **Event-driven Architecture**: Message queues for async processing

## 📝 License

MIT License - see LICENSE file for details
