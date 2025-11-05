# FinOps SaaS Setup Guide

This guide will help you get the FinOps SaaS platform up and running on your local machine.

## Prerequisites

### Required Software
1. **Node.js** (v18.x or higher)
   - Download from: https://nodejs.org/
   - Verify installation: `node --version`

2. **PostgreSQL** (v14.x or higher)
   - Download from: https://www.postgresql.org/download/
   - Or use Docker: `docker run --name finops-postgres -e POSTGRES_PASSWORD=password -p 5432:5432 -d postgres`
   - Verify installation: `psql --version`

3. **Git**
   - Download from: https://git-scm.com/
   - Verify installation: `git --version`

## Step-by-Step Setup

### 1. Clone the Repository
```bash
git clone <your-repository-url>
cd "FinOps SaaS"
```

### 2. Install Dependencies
```bash
npm install
```

This will install all required packages including:
- Next.js
- React
- Prisma
- NextAuth
- Tailwind CSS
- And more...

### 3. Set Up PostgreSQL Database

#### Option A: Local PostgreSQL
1. Create a new database:
   ```bash
   psql -U postgres
   CREATE DATABASE finops_saas;
   \q
   ```

2. Your connection string will be:
   ```
   postgresql://postgres:password@localhost:5432/finops_saas
   ```

#### Option B: Docker PostgreSQL
```bash
docker run --name finops-postgres \
  -e POSTGRES_DB=finops_saas \
  -e POSTGRES_USER=finops \
  -e POSTGRES_PASSWORD=your_password \
  -p 5432:5432 \
  -d postgres:14
```

Connection string:
```
postgresql://finops:your_password@localhost:5432/finops_saas
```

### 4. Configure Environment Variables

1. Copy the example environment file:
   ```bash
   cp .env.example .env
   ```

2. Edit `.env` and fill in the values:

```env
# Database
DATABASE_URL="postgresql://postgres:password@localhost:5432/finops_saas?schema=public"

# NextAuth Secret (Generate a random string)
# You can generate one with: openssl rand -base64 32
NEXTAUTH_SECRET="your-secret-key-here"
NEXTAUTH_URL="http://localhost:3000"

# Google OAuth (Optional - for Google Sign-In)
GOOGLE_CLIENT_ID="your-google-client-id"
GOOGLE_CLIENT_SECRET="your-google-client-secret"

# Microsoft OAuth (Optional - for Microsoft Sign-In)
MICROSOFT_CLIENT_ID="your-microsoft-client-id"
MICROSOFT_CLIENT_SECRET="your-microsoft-client-secret"
```

### 5. Set Up the Database Schema

Run these commands to set up your database:

```bash
# Generate Prisma Client
npm run db:generate

# Push schema to database (for development)
npm run db:push
```

For production, use migrations:
```bash
npm run db:migrate
```

### 6. Start the Development Server

```bash
npm run dev
```

The application will be available at: **http://localhost:3000**

### 7. Create Your First Account

1. Navigate to http://localhost:3000
2. Click "Get Started" or "Sign Up"
3. Create an account with email and password
4. Complete the onboarding wizard
5. Start using the platform!

## Optional: Set Up OAuth Providers

### Google OAuth Setup

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project
3. Enable "Google+ API"
4. Go to "Credentials" → "Create Credentials" → "OAuth client ID"
5. Application type: "Web application"
6. Authorized redirect URIs:
   - `http://localhost:3000/api/auth/callback/google` (development)
   - `https://yourdomain.com/api/auth/callback/google` (production)
7. Copy Client ID and Client Secret to your `.env` file

### Microsoft OAuth Setup

1. Go to [Azure Portal](https://portal.azure.com/)
2. Navigate to "Azure Active Directory" → "App registrations"
3. Click "New registration"
4. Add redirect URI: `http://localhost:3000/api/auth/callback/microsoft`
5. Generate a client secret
6. Copy Application (client) ID and secret to your `.env` file

## Useful Commands

### Database Management
```bash
# Open Prisma Studio (visual database editor)
npm run db:studio

# Generate Prisma Client after schema changes
npm run db:generate

# Create a new migration
npm run db:migrate

# Reset database (WARNING: deletes all data)
npx prisma migrate reset
```

### Development
```bash
# Start development server
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Run linter
npm run lint
```

### Debugging
```bash
# Check Prisma schema
npx prisma validate

# View current database
npx prisma db pull

# Format Prisma schema
npx prisma format
```

## Troubleshooting

### Database Connection Issues

**Problem**: Cannot connect to PostgreSQL
**Solution**:
1. Ensure PostgreSQL is running
2. Check your connection string in `.env`
3. Verify database exists: `psql -U postgres -l`

### Prisma Issues

**Problem**: `@prisma/client` not found
**Solution**:
```bash
npm run db:generate
```

**Problem**: Schema out of sync
**Solution**:
```bash
npm run db:push
```

### Authentication Issues

**Problem**: NextAuth errors
**Solution**:
1. Check `NEXTAUTH_SECRET` is set
2. Verify `NEXTAUTH_URL` matches your domain
3. Clear cookies and try again

### Port Already in Use

**Problem**: Port 3000 is already in use
**Solution**:
```bash
# Use a different port
PORT=3001 npm run dev
```

Or kill the process using port 3000:
```bash
# macOS/Linux
lsof -ti:3000 | xargs kill

# Windows
netstat -ano | findstr :3000
taskkill /PID <PID> /F
```

## Next Steps

Once your application is running:

1. **Explore the Dashboard**: Navigate through different sections
2. **Create Test Data**: Add sample invoices and expenses
3. **Test Features**: Try forecasting, scenario planning, and AI insights
4. **Customize**: Modify colors, branding, and features to your needs
5. **Deploy**: Follow deployment guide in README.md

## Getting Help

- Check the main README.md for detailed documentation
- Review code comments for implementation details
- Check Next.js documentation: https://nextjs.org/docs
- Check Prisma documentation: https://www.prisma.io/docs

## Security Notes

⚠️ **Important for Production:**
- Never commit `.env` file to git
- Use strong, unique values for `NEXTAUTH_SECRET`
- Enable HTTPS in production
- Use secure password hashing (already implemented)
- Implement rate limiting for API routes
- Regular security audits and updates

---

Happy coding! 🚀

