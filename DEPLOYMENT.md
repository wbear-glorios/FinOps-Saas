# Deployment Guide for FinOps SaaS

This guide covers deploying FinOps SaaS to production environments.

## Prerequisites

- Git repository (GitHub, GitLab, or Bitbucket)
- PostgreSQL database (local or cloud)
- Domain name (optional but recommended)

## Deployment Options

### 1. Vercel (Recommended) ⭐

Vercel provides the easiest deployment experience for Next.js applications.

#### Steps:

1. **Push your code to GitHub**
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin <your-repo-url>
   git push -u origin main
   ```

2. **Import to Vercel**
   - Go to [vercel.com](https://vercel.com)
   - Click "New Project"
   - Import your GitHub repository
   - Vercel will auto-detect Next.js settings

3. **Configure Environment Variables**
   Add these in Vercel dashboard (Settings → Environment Variables):
   ```
   DATABASE_URL=your-production-database-url
   NEXTAUTH_SECRET=your-production-secret
   NEXTAUTH_URL=https://yourdomain.com
   GOOGLE_CLIENT_ID=your-google-client-id
   GOOGLE_CLIENT_SECRET=your-google-client-secret
   ```

4. **Set up PostgreSQL Database**
   
   **Option A: Vercel Postgres**
   - Navigate to Storage → Create Database → Postgres
   - Copy connection string to `DATABASE_URL`

   **Option B: Supabase** (Free tier available)
   - Sign up at [supabase.com](https://supabase.com)
   - Create a new project
   - Get connection string from Settings → Database
   - Use the "Connection Pooling" URL for production

   **Option C: Railway** (Free tier available)
   - Sign up at [railway.app](https://railway.app)
   - Create PostgreSQL database
   - Copy connection string

5. **Run Database Migrations**
   ```bash
   # Install Vercel CLI
   npm i -g vercel

   # Pull environment variables
   vercel env pull

   # Run migrations
   npx prisma migrate deploy
   ```

6. **Deploy**
   - Click "Deploy" in Vercel
   - Your app will be live at `your-project.vercel.app`

7. **Custom Domain** (Optional)
   - Go to Settings → Domains
   - Add your custom domain
   - Update DNS records as instructed

---

### 2. Railway

Railway offers simple deployment with integrated databases.

#### Steps:

1. **Sign up at Railway**
   - Go to [railway.app](https://railway.app)
   - Connect your GitHub account

2. **Create New Project**
   - Click "New Project"
   - Choose "Deploy from GitHub repo"
   - Select your repository

3. **Add PostgreSQL**
   - Click "New" → "Database" → "PostgreSQL"
   - Railway will automatically create and link the database

4. **Configure Environment Variables**
   ```
   NEXTAUTH_SECRET=your-production-secret
   NEXTAUTH_URL=${{RAILWAY_PUBLIC_DOMAIN}}
   GOOGLE_CLIENT_ID=your-google-client-id
   GOOGLE_CLIENT_SECRET=your-google-client-secret
   ```

5. **Set Build Command**
   - Settings → Build Command: `npm run build && npx prisma generate`
   - Start Command: `npm start`

6. **Deploy**
   - Railway will automatically deploy on git push
   - Access at generated railway.app domain

---

### 3. AWS (Advanced)

For full control and scalability.

#### Components Needed:
- **AWS Amplify** or **EC2** for hosting
- **RDS PostgreSQL** for database
- **S3** for static assets
- **CloudFront** for CDN
- **Route 53** for DNS

#### Quick Setup with Amplify:

1. **Install Amplify CLI**
   ```bash
   npm install -g @aws-amplify/cli
   amplify configure
   ```

2. **Initialize Amplify**
   ```bash
   amplify init
   amplify add hosting
   ```

3. **Deploy**
   ```bash
   amplify publish
   ```

---

### 4. DigitalOcean App Platform

Cost-effective option with good performance.

#### Steps:

1. **Create App**
   - Go to DigitalOcean App Platform
   - Connect GitHub repository

2. **Configure Build**
   - Build Command: `npm run build`
   - Run Command: `npm start`

3. **Add Database**
   - Create managed PostgreSQL database
   - Link to app

4. **Set Environment Variables**
   - Add all required env vars in App Platform dashboard

5. **Deploy**
   - DigitalOcean will build and deploy automatically

---

## Database Setup for Production

### Running Migrations

After deployment, run migrations:

```bash
# Using Prisma
npx prisma migrate deploy

# Or if using db push (not recommended for production)
npx prisma db push
```

### Database Connection Pooling

For production, use connection pooling to handle multiple connections:

**Prisma with PgBouncer:**
```env
# Direct URL for migrations
DATABASE_URL="postgresql://user:pass@host:5432/db"

# Pooled URL for queries
DATABASE_URL_POOLED="postgresql://user:pass@host:6543/db?pgbouncer=true"
```

Update `prisma/schema.prisma`:
```prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL_POOLED")
  directUrl = env("DATABASE_URL")
}
```

---

## Environment Variables Checklist

### Required:
- ✅ `DATABASE_URL` - PostgreSQL connection string
- ✅ `NEXTAUTH_SECRET` - Secret for JWT tokens
- ✅ `NEXTAUTH_URL` - Your production URL

### Optional but Recommended:
- 🔶 `GOOGLE_CLIENT_ID` - For Google OAuth
- 🔶 `GOOGLE_CLIENT_SECRET` - For Google OAuth
- 🔶 `MICROSOFT_CLIENT_ID` - For Microsoft OAuth
- 🔶 `MICROSOFT_CLIENT_SECRET` - For Microsoft OAuth

### For Enhanced Features:
- 💡 `OPENAI_API_KEY` - For advanced AI features
- 💡 `STRIPE_SECRET_KEY` - For payment processing
- 💡 `SMTP_*` - For email notifications

---

## Post-Deployment Checklist

After deploying, verify:

- [ ] Application loads successfully
- [ ] Database connection works
- [ ] Authentication (email/password) works
- [ ] OAuth providers work (if configured)
- [ ] All pages load without errors
- [ ] Dashboard displays data correctly
- [ ] API routes respond properly
- [ ] SSL certificate is active (HTTPS)
- [ ] Custom domain works (if configured)
- [ ] Environment variables are secure

---

## Performance Optimization

### 1. Enable Caching
```typescript
// app/dashboard/page.tsx
export const revalidate = 60 // Revalidate every 60 seconds
```

### 2. Optimize Images
- Use Next.js Image component
- Configure image optimization in `next.config.js`

### 3. Database Indexes
Ensure indexes exist on frequently queried fields:
```prisma
@@index([companyId])
@@index([status])
@@index([createdAt])
```

### 4. Connection Pooling
Use Prisma Data Proxy or PgBouncer for connection pooling.

---

## Monitoring & Logging

### Vercel
- Built-in analytics and logs
- Access in Vercel Dashboard → Analytics

### External Services
- **Sentry** - Error tracking
- **LogRocket** - Session replay
- **Datadog** - Full observability

### Set up Sentry:
```bash
npm install @sentry/nextjs
npx @sentry/wizard -i nextjs
```

---

## Security Best Practices

1. **Environment Variables**
   - Never commit `.env` files
   - Use platform-specific secret management
   - Rotate secrets regularly

2. **Database**
   - Use SSL connections
   - Limit database user permissions
   - Enable audit logging

3. **API Routes**
   - Implement rate limiting
   - Validate all inputs
   - Use CORS properly

4. **Authentication**
   - Enable 2FA for admin accounts
   - Use secure session storage
   - Implement password policies

---

## Backup & Recovery

### Database Backups

**Automated (Recommended):**
- Vercel Postgres: Automatic daily backups
- Supabase: Point-in-time recovery
- Railway: Automatic backups

**Manual:**
```bash
# Backup
pg_dump $DATABASE_URL > backup.sql

# Restore
psql $DATABASE_URL < backup.sql
```

---

## Scaling Considerations

### Horizontal Scaling
- Vercel automatically scales
- Use load balancers for other platforms

### Database Scaling
- Read replicas for read-heavy workloads
- Connection pooling (PgBouncer)
- Consider upgrading database tier

### CDN
- Enable Vercel Edge Network
- Or use CloudFront for static assets

---

## Troubleshooting

### Build Failures
```bash
# Check build logs
# Ensure all dependencies are in package.json
npm run build
```

### Database Connection Issues
- Verify connection string format
- Check network/firewall rules
- Test connection locally

### OAuth Issues
- Verify redirect URLs include production domain
- Check OAuth credentials
- Ensure NEXTAUTH_URL is correct

---

## Cost Optimization

### Vercel
- **Hobby**: Free for personal projects
- **Pro**: $20/month (recommended for production)

### Database
- **Supabase**: Free tier available (500MB)
- **Railway**: $5/month for 512MB
- **Vercel Postgres**: Pay per usage

### Estimated Monthly Cost
- **Starter**: $0-10/month (Hobby + free database)
- **Small Business**: $25-50/month
- **Growth**: $100-200/month

---

## Support Resources

- **Vercel Docs**: https://vercel.com/docs
- **Next.js Docs**: https://nextjs.org/docs
- **Prisma Docs**: https://www.prisma.io/docs
- **Community**: Discord, GitHub Discussions

---

## Rollback Procedure

If deployment fails:

1. **Vercel**: Instant rollback in dashboard
   - Deployments → Previous deployment → Promote

2. **Manual**:
   ```bash
   git revert HEAD
   git push origin main
   ```

3. **Database**: Restore from backup
   ```bash
   psql $DATABASE_URL < backup.sql
   ```

---

**Need help?** Open an issue on GitHub or contact support.

Happy deploying! 🚀

