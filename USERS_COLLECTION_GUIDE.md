# PayloadCMS v3 - Enhanced Users Collection Guide

## Overview

This PayloadCMS v3 project has been enhanced with a comprehensive Users collection that includes advanced user management features, role-based access control, and a modern admin interface.

## What's Been Added

### Enhanced Users Collection

The Users collection (`src/collections/Users.ts`) now includes:

#### Fields:
- **Email** - Built-in authentication field
- **First Name** - Required text field for user's first name
- **Last Name** - Required text field for user's last name
- **Role** - Select field with three options:
  - Admin (full access)
  - Editor (content management)
  - User (basic access)
- **Avatar** - Upload field linked to Media collection for profile pictures
- **Bio** - Textarea for user biography/description
- **Is Active** - Checkbox to enable/disable user accounts

#### Access Control:
- **Read Access**: Users can view their own profile; Admins can view all users
- **Update Access**: Users can edit their own profile; Admins can edit all users
- **Delete Access**: Only Admins can delete user accounts

## How This Project Works

### 1. Database Setup
- Uses PostgreSQL as the database (configured in `payload.config.ts`)
- Database runs in Docker container for easy development
- Connection configured via `DATABASE_URI` environment variable

### 2. Authentication System
- Built-in JWT-based authentication
- Email/password login system
- Role-based permissions
- Secure session management

### 3. Admin Interface
- Modern, responsive admin dashboard at `/admin`
- Collection management interface
- User-friendly forms for data entry
- Media upload and management
- Real-time validation

### 4. API Endpoints
PayloadCMS automatically generates REST and GraphQL APIs:

#### REST API:
- `GET /api/users` - List users (with access control)
- `POST /api/users` - Create new user
- `GET /api/users/:id` - Get specific user
- `PATCH /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user
- `POST /api/users/login` - User authentication
- `POST /api/users/logout` - User logout

#### GraphQL API:
- Available at `/api/graphql`
- Full CRUD operations
- Relationship queries
- Real-time subscriptions

## Getting Started

### Prerequisites
- Node.js 18+
- Docker (for PostgreSQL)
- pnpm package manager

### Installation & Setup

1. **Install Dependencies**:
   ```bash
   pnpm install
   ```

2. **Start Database**:
   ```bash
   docker-compose up postgres -d
   ```

3. **Start Development Server**:
   ```bash
   pnpm dev
   ```

4. **Access the Application**:
   - Frontend: http://localhost:3000
   - Admin Panel: http://localhost:3000/admin
   - GraphQL Playground: http://localhost:3000/api/graphql

### First Time Setup

1. Navigate to http://localhost:3000/admin
2. Create your first admin user account
3. Start managing users and content through the admin interface

## Project Structure

```
src/
├── app/
│   ├── (frontend)/          # Frontend pages
│   ├── (payload)/           # Admin interface
│   └── my-route/           # Custom API routes
├── collections/
│   ├── Users.ts            # Enhanced Users collection
│   └── Media.ts            # Media/file uploads
├── payload.config.ts       # Main Payload configuration
└── payload-types.ts        # Generated TypeScript types
```

## Key Features

### 1. Role-Based Access Control
- **Admin**: Full system access, user management, content control
- **Editor**: Content creation and editing capabilities
- **User**: Basic authenticated access

### 2. Media Management
- File upload system
- Image optimization with Sharp
- Relationship between users and their avatars

### 3. Type Safety
- Full TypeScript support
- Auto-generated types from collections
- Type-safe API interactions

### 4. Modern Development Stack
- Next.js 15 for frontend framework
- PostgreSQL for reliable data storage
- Docker for consistent development environment
- ESLint and Prettier for code quality

## Customization

### Adding New Fields
To add new fields to the Users collection, edit `src/collections/Users.ts`:

```typescript
fields: [
  // ... existing fields
  {
    name: 'phoneNumber',
    type: 'text',
    validate: (val) => {
      // Add validation logic
    }
  }
]
```

### Creating New Collections
Create new files in `src/collections/` and add them to `payload.config.ts`:

```typescript
import { Posts } from './collections/Posts'

export default buildConfig({
  collections: [Users, Media, Posts],
  // ... other config
})
```

## Production Deployment

1. **Build the Application**:
   ```bash
   pnpm build
   ```

2. **Set Environment Variables**:
   - `DATABASE_URI`: Production PostgreSQL connection
   - `PAYLOAD_SECRET`: Strong secret key for JWT tokens

3. **Start Production Server**:
   ```bash
   pnpm start
   ```

## Security Considerations

- Change `PAYLOAD_SECRET` in production
- Use strong database passwords
- Implement proper SSL/TLS certificates
- Regular security updates
- Monitor access logs

## Support & Documentation

- [PayloadCMS Documentation](https://payloadcms.com/docs)
- [Next.js Documentation](https://nextjs.org/docs)
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)

This enhanced Users collection provides a solid foundation for building sophisticated web applications with user management, authentication, and role-based access control.