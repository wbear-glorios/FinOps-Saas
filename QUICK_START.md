# Quick Start Guide - FinOps SaaS

Get up and running in 5 minutes! ⚡

## Prerequisites
- Node.js 18+ installed
- PostgreSQL running
- Git installed

## Step 1: Install Dependencies (1 min)
```bash
npm install
```

## Step 2: Configure Environment (1 min)
```bash
# Create .env file
cp .env.example .env
```

Edit `.env` and add your database URL:
```env
DATABASE_URL="postgresql://postgres:password@localhost:5432/finops_saas"
NEXTAUTH_SECRET="run: openssl rand -base64 32"
NEXTAUTH_URL="http://localhost:3000"
```

## Step 3: Setup Database (2 min)
```bash
# Generate Prisma Client
npm run db:generate

# Create database tables
npm run db:push
```

## Step 4: Start Development Server (30 sec)
```bash
npm run dev
```

## Step 5: Open in Browser (30 sec)
Navigate to: **http://localhost:3000**

---

## 🎉 You're Ready!

1. Click "Get Started" to create your account
2. Complete the onboarding wizard
3. Start exploring the dashboard!

---

## Common Issues?

**Can't connect to database?**
```bash
# Check if PostgreSQL is running
pg_isready

# Or start PostgreSQL
# macOS: brew services start postgresql
# Linux: sudo systemctl start postgresql
# Windows: Start PostgreSQL service
```

**Port 3000 already in use?**
```bash
# Use different port
PORT=3001 npm run dev
```

**Prisma errors?**
```bash
# Regenerate client
npm run db:generate
```

---

## Next Steps

- 📖 Read [README.md](README.md) for full documentation
- 🛠️ See [SETUP_GUIDE.md](SETUP_GUIDE.md) for detailed setup
- 🚀 Check [DEPLOYMENT.md](DEPLOYMENT.md) for production deployment
- 📊 Review [PROJECT_SUMMARY.md](PROJECT_SUMMARY.md) for project overview

---

## Need Help?

Check the guides above or open an issue on GitHub!

Happy coding! 🚀

