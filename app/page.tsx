import Link from "next/link"
import { Button } from "@/components/ui/button"
import { ArrowRight, TrendingUp, DollarSign, Brain, Shield } from "lucide-react"

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-accent-50">
      {/* Header */}
      <header className="container mx-auto px-4 py-6">
        <nav className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
              <TrendingUp className="w-6 h-6 text-white" />
            </div>
            <span className="text-2xl font-bold text-primary">FinOps</span>
          </div>
          <div className="flex items-center space-x-4">
            <Link href="/auth/signin">
              <Button variant="ghost">Sign In</Button>
            </Link>
            <Link href="/auth/signup">
              <Button>Get Started</Button>
            </Link>
          </div>
        </nav>
      </header>

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-20 text-center">
        <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6">
          Your AI-Powered
          <span className="block text-primary mt-2">Virtual CFO</span>
        </h1>
        <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
          Financial intelligence, automation, and actionable insights that directly 
          increase profitability for SMBs and growth companies.
        </p>
        <div className="flex items-center justify-center space-x-4">
          <Link href="/auth/signup">
            <Button size="lg" className="text-lg">
              Start Free Trial <ArrowRight className="ml-2 w-5 h-5" />
            </Button>
          </Link>
          <Link href="#features">
            <Button size="lg" variant="outline" className="text-lg">
              Learn More
            </Button>
          </Link>
        </div>
        <p className="text-sm text-gray-500 mt-4">
          No credit card required • 14-day free trial
        </p>
      </section>

      {/* Features Grid */}
      <section id="features" className="container mx-auto px-4 py-20">
        <h2 className="text-4xl font-bold text-center mb-12">
          Everything you need to manage your finances
        </h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          <FeatureCard
            icon={<DollarSign className="w-8 h-8" />}
            title="Cash Flow Forecasting"
            description="AI-powered 30/60/90 day forecasts with payment delay predictions"
          />
          <FeatureCard
            icon={<TrendingUp className="w-8 h-8" />}
            title="Automated Invoicing"
            description="Create, send, and track invoices with automatic payment reminders"
          />
          <FeatureCard
            icon={<Brain className="w-8 h-8" />}
            title="Expense Optimization"
            description="AI suggests cost-saving opportunities and vendor alternatives"
          />
          <FeatureCard
            icon={<Shield className="w-8 h-8" />}
            title="Scenario Planning"
            description="Model best/worst case scenarios to make confident decisions"
          />
        </div>
      </section>

      {/* Pricing Preview */}
      <section className="container mx-auto px-4 py-20 bg-muted/30 rounded-3xl">
        <h2 className="text-4xl font-bold text-center mb-12">
          Simple, Transparent Pricing
        </h2>
        <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
          <PricingCard
            tier="SMB"
            price="$199"
            features={[
              "Up to 5 users",
              "Automated invoicing",
              "Cash flow forecasting",
              "Basic expense tracking",
              "Email support",
            ]}
          />
          <PricingCard
            tier="Mid-Market"
            price="$799"
            features={[
              "Up to 20 users",
              "Everything in SMB",
              "AI insights & optimization",
              "Scenario planning",
              "Priority support",
              "Custom integrations",
            ]}
            highlighted
          />
          <PricingCard
            tier="Enterprise"
            price="Custom"
            features={[
              "Unlimited users",
              "Everything in Mid-Market",
              "Dedicated account manager",
              "Advanced analytics",
              "API access",
              "White-label options",
            ]}
          />
        </div>
      </section>

      {/* Footer */}
      <footer className="container mx-auto px-4 py-12 text-center text-gray-600">
        <p>&copy; 2025 FinOps SaaS. All rights reserved.</p>
      </footer>
    </div>
  )
}

function FeatureCard({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode
  title: string
  description: string
}) {
  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
      <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center text-primary mb-4">
        {icon}
      </div>
      <h3 className="text-xl font-semibold mb-2">{title}</h3>
      <p className="text-gray-600">{description}</p>
    </div>
  )
}

function PricingCard({
  tier,
  price,
  features,
  highlighted = false,
}: {
  tier: string
  price: string
  features: string[]
  highlighted?: boolean
}) {
  return (
    <div
      className={`bg-white p-8 rounded-xl shadow-sm border ${
        highlighted
          ? "border-primary ring-2 ring-primary ring-offset-2"
          : "border-gray-100"
      }`}
    >
      <h3 className="text-2xl font-bold mb-2">{tier}</h3>
      <p className="text-4xl font-bold text-primary mb-6">
        {price}
        {price !== "Custom" && <span className="text-lg text-gray-600">/mo</span>}
      </p>
      <ul className="space-y-3 mb-8">
        {features.map((feature, i) => (
          <li key={i} className="flex items-start">
            <span className="text-secondary mr-2">✓</span>
            <span className="text-gray-600">{feature}</span>
          </li>
        ))}
      </ul>
      <Button className="w-full" variant={highlighted ? "default" : "outline"}>
        Get Started
      </Button>
    </div>
  )
}

