# FinOps SaaS - AI CFO & Business Control Hub

A modern B2B SaaS platform that acts as a virtual CFO and operations co-pilot for SMBs and growth companies. Built with Next.js 14, TypeScript, Prisma, and PostgreSQL.

![FinOps SaaS](https://img.shields.io/badge/Next.js-14-black?style=flat-square&logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5.5-blue?style=flat-square&logo=typescript)
![Prisma](https://img.shields.io/badge/Prisma-5.18-2D3748?style=flat-square&logo=prisma)

## 🎯 Features

### Core MVP Features

- **🔐 Authentication System**
  - Email/Password authentication
  - Google OAuth integration
  - Microsoft OAuth support
  - Secure session management with NextAuth

- **📊 Financial Dashboard**
  - Real-time financial metrics (Revenue, Expenses, Profit)
  - Cash runway calculator
  - Accounts Receivable/Payable tracking
  - Interactive charts and visualizations

- **📄 Automated Invoicing**
  - Create and send professional invoices
  - Automatic payment reminders
  - Invoice status tracking (Draft, Sent, Paid, Overdue)
  - Multi-currency support
  - Integration-ready (Stripe, PayPal, Wise)

- **💰 Expense Tracking**
  - Categorized expense management
  - Recurring expense tracking
  - Vendor analysis
  - Expense trend detection

- **🔮 Cash Flow Forecasting**
  - AI-powered 30/60/90 day forecasts
  - Payment delay predictions
  - Confidence scoring
  - Historical trend analysis

- **📈 Scenario Planning**
  - Best/Worst/Expected case modeling
  - Adjustable revenue and expense parameters
  - Visual profit projections
  - Exportable scenario reports

- **💡 AI Insights & ROI Metrics**
  - Cost optimization recommendations
  - Vendor comparison suggestions
  - Expense anomaly detection
  - Actionable business insights

- **⚙️ Settings & Security**
  - User role management (Admin, Finance Team, Viewer)
  - 2FA support (ready to implement)
  - Multi-currency configuration
  - Company profile management

## 🚀 Tech Stack

- **Frontend**: Next.js 14 (App Router), React 18, TypeScript
- **Styling**: Tailwind CSS, shadcn/ui components
- **Backend**: Next.js API Routes
- **Database**: PostgreSQL with Prisma ORM
- **Authentication**: NextAuth.js
- **Charts**: Recharts
- **Icons**: Lucide React

## 📋 Prerequisites

Before you begin, ensure you have the following installed:
- Node.js 18.x or higher
- PostgreSQL 14.x or higher
- npm or yarn package manager

## 🛠️ Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd "FinOps SaaS"
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   ```
   
   Edit `.env` and add your configuration:
   ```env
   DATABASE_URL="postgresql://user:password@localhost:5432/finops_saas"
   NEXTAUTH_SECRET="your-secret-key"
   NEXTAUTH_URL="http://localhost:3000"
   GOOGLE_CLIENT_ID="your-google-client-id"
   GOOGLE_CLIENT_SECRET="your-google-client-secret"
   ```

4. **Set up the database**
   ```bash
   # Generate Prisma Client
   npm run db:generate
   
   # Push schema to database
   npm run db:push
   ```

5. **Start the development server**
   ```bash
   npm run dev
   ```

6. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## 📊 Database Schema

The application uses Prisma ORM with the following main models:

- **User**: User accounts with role-based access
- **Company**: Company profiles and settings
- **Invoice**: Invoice management and tracking
- **Expense**: Expense records and categorization
- **CashflowForecast**: AI-generated cash flow predictions
- **Scenario**: Business scenario modeling
- **AIInsight**: AI-generated business insights
- **Integration**: Third-party service connections

## 🎨 Design System

**Brand Colors:**
- Primary (Trust): Deep Blue `#1E3A8A`
- Secondary (Growth): Emerald Green `#10B981`
- Accent (Innovation): Tech Purple `#7C3AED`
- Background: Soft Gray/White `#F9FAFB`

## 🔒 Authentication

The app supports multiple authentication methods:
- Email/Password (with bcrypt hashing)
- Google OAuth
- Microsoft OAuth (ready to configure)

To set up OAuth providers:
1. Create OAuth apps in Google/Microsoft Developer Console
2. Add credentials to `.env`
3. Update `authOptions` in `app/api/auth/[...nextauth]/route.ts`

## 📱 Pages Structure

```
/                          # Landing page
/auth/signin              # Sign in page
/auth/signup              # Sign up page
/onboarding               # Company setup wizard
/dashboard                # Main dashboard
/dashboard/invoices       # Invoice management
/dashboard/expenses       # Expense tracking
/dashboard/forecast       # Cash flow forecasting
/dashboard/scenarios      # Scenario planning
/dashboard/insights       # AI insights & ROI
/dashboard/settings       # Settings & configuration
```

## 🔧 Available Scripts

```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run start        # Start production server
npm run lint         # Run ESLint
npm run db:generate  # Generate Prisma Client
npm run db:push      # Push schema to database
npm run db:studio    # Open Prisma Studio
npm run db:migrate   # Create and run migrations
```

## 🚢 Deployment

### Vercel (Recommended)

1. Push your code to GitHub
2. Import project in Vercel
3. Add environment variables
4. Deploy

### Manual Deployment

1. Build the application:
   ```bash
   npm run build
   ```

2. Set up PostgreSQL database

3. Run migrations:
   ```bash
   npm run db:migrate
   ```

4. Start the server:
   ```bash
   npm start
   ```

## 💼 Business Model

**Subscription Tiers:**
- **Free**: Limited features for trial
- **SMB**: $99-$399/month (Up to 5 users)
- **Mid-Market**: $499-$1,499/month (Up to 20 users)
- **Enterprise**: Custom pricing (Unlimited users)

## 🗺️ Roadmap

### Phase 1 (Current MVP)
- ✅ User authentication
- ✅ Financial dashboard
- ✅ Invoice management
- ✅ Expense tracking
- ✅ Cash flow forecasting
- ✅ Scenario planning
- ✅ AI insights

### Phase 2 (Coming Soon)
- [ ] Stripe payment integration
- [ ] QuickBooks/Xero integration
- [ ] Advanced AI predictions (OpenAI integration)
- [ ] Email automation
- [ ] Mobile responsive optimization
- [ ] PDF invoice generation
- [ ] Advanced reporting

### Phase 3 (Future)
- [ ] Mobile apps (iOS/Android)
- [ ] API access for enterprises
- [ ] White-label solutions
- [ ] Advanced analytics dashboard
- [ ] Team collaboration features

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

This project is proprietary software. All rights reserved.

## 📧 Support

For support, email support@finops-saas.com or join our Slack community.

## 🙏 Acknowledgments

- Next.js team for the amazing framework
- Vercel for hosting platform
- shadcn for the beautiful UI components
- Prisma for the excellent ORM

---

Built with ❤️ for SMBs and growth companies

