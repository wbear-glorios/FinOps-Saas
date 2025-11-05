import { getServerSession } from "next-auth"
import { authOptions } from "@/app/api/auth/[...nextauth]/route"
import { redirect } from "next/navigation"
import { prisma } from "@/lib/prisma"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Lightbulb, TrendingUp, AlertTriangle, CheckCircle, XCircle } from "lucide-react"
import { formatCurrency } from "@/lib/utils"

async function generateInsights(companyId: string) {
  // Get existing insights
  let insights = await prisma.aIInsight.findMany({
    where: {
      companyId,
      isDismissed: false
    },
    orderBy: { createdAt: 'desc' }
  })

  // If no insights exist, generate them
  if (insights.length === 0) {
    const expenses = await prisma.expense.findMany({
      where: { companyId }
    })

    const newInsights = []

    // Analyze expenses by vendor
    const vendorSpending = expenses.reduce((acc, exp) => {
      acc[exp.vendor] = (acc[exp.vendor] || 0) + exp.amount
      return acc
    }, {} as Record<string, number>)

    // Find high-spending vendors
    const highSpendingVendors = Object.entries(vendorSpending)
      .filter(([_, amount]) => amount > 5000)
      .sort(([, a], [, b]) => b - a)

    for (const [vendor, amount] of highSpendingVendors.slice(0, 3)) {
      const insight = await prisma.aIInsight.create({
        data: {
          companyId,
          type: "cost_optimization",
          title: `High spending on ${vendor}`,
          description: `You've spent ${formatCurrency(amount)} on ${vendor}. Consider negotiating better rates or exploring alternative vendors to save up to 15-20%.`,
          impact: "HIGH",
          actionable: true,
          metadata: {
            vendor,
            amount,
            potentialSavings: amount * 0.15
          }
        }
      })
      newInsights.push(insight)
    }

    // Analyze recurring expenses
    const recurringExpenses = expenses.filter(exp => exp.isRecurring)
    if (recurringExpenses.length > 0) {
      const totalRecurring = recurringExpenses.reduce((sum, exp) => sum + exp.amount, 0)
      const insight = await prisma.aIInsight.create({
        data: {
          companyId,
          type: "cost_optimization",
          title: "Optimize Recurring Expenses",
          description: `You have ${recurringExpenses.length} recurring expenses totaling ${formatCurrency(totalRecurring)}/month. Review these subscriptions and eliminate unused services to save 10-30%.`,
          impact: "MEDIUM",
          actionable: true,
          metadata: {
            count: recurringExpenses.length,
            totalAmount: totalRecurring,
            potentialSavings: totalRecurring * 0.2
          }
        }
      })
      newInsights.push(insight)
    }

    // Analyze invoicing efficiency
    const invoices = await prisma.invoice.findMany({
      where: { companyId }
    })

    const overdueInvoices = invoices.filter(inv => 
      inv.status === "OVERDUE" || 
      (inv.status === "SENT" && new Date(inv.dueDate) < new Date())
    )

    if (overdueInvoices.length > 0) {
      const overdueAmount = overdueInvoices.reduce((sum, inv) => sum + inv.amount, 0)
      const insight = await prisma.aIInsight.create({
        data: {
          companyId,
          type: "cash_runway",
          title: "Improve Invoice Collection",
          description: `You have ${overdueInvoices.length} overdue invoices worth ${formatCurrency(overdueAmount)}. Enable automatic payment reminders to improve cash flow by 25%.`,
          impact: "HIGH",
          actionable: true,
          metadata: {
            count: overdueInvoices.length,
            amount: overdueAmount
          }
        }
      })
      newInsights.push(insight)
    }

    // General efficiency insight
    const generalInsight = await prisma.aIInsight.create({
      data: {
        companyId,
        type: "cost_optimization",
        title: "Automate Payment Workflows",
        description: "By automating invoice generation and payment tracking, similar businesses have reduced administrative costs by 40% and improved cash flow by 30%.",
        impact: "MEDIUM",
        actionable: true,
        metadata: {
          roi: "40% cost reduction"
        }
      }
    })
    newInsights.push(generalInsight)

    insights = newInsights
  }

  return insights
}

function getImpactColor(impact: string) {
  switch (impact) {
    case "HIGH":
      return "text-red-600 bg-red-100"
    case "MEDIUM":
      return "text-orange-600 bg-orange-100"
    case "LOW":
      return "text-blue-600 bg-blue-100"
    default:
      return "text-gray-600 bg-gray-100"
  }
}

function getImpactIcon(impact: string) {
  switch (impact) {
    case "HIGH":
      return <AlertTriangle className="w-5 h-5" />
    case "MEDIUM":
      return <TrendingUp className="w-5 h-5" />
    default:
      return <Lightbulb className="w-5 h-5" />
  }
}

export default async function InsightsPage() {
  const session = await getServerSession(authOptions)

  if (!session?.user?.email) {
    redirect("/auth/signin")
  }

  const user = await prisma.user.findUnique({
    where: { email: session.user.email },
    include: { company: true }
  })

  if (!user?.companyId) {
    redirect("/onboarding")
  }

  const insights = await generateInsights(user.companyId)

  // Calculate total potential savings
  const totalSavings = insights.reduce((sum, insight) => {
    const savings = insight.metadata?.potentialSavings || 0
    return sum + (typeof savings === 'number' ? savings : 0)
  }, 0)

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">ROI Insights</h1>
        <p className="text-gray-500">AI-powered recommendations to optimize your business</p>
      </div>

      {/* Summary Card */}
      <Card className="border-secondary/50 bg-secondary/5">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Lightbulb className="w-6 h-6 text-secondary" />
            Potential Savings Identified
          </CardTitle>
          <CardDescription>Based on your current spending patterns</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-4xl font-bold text-secondary mb-2">
            {formatCurrency(totalSavings, user.company?.currency)}
          </div>
          <p className="text-sm text-gray-600">
            {insights.length} actionable insights to improve your bottom line
          </p>
        </CardContent>
      </Card>

      {/* Insights List */}
      <div className="space-y-4">
        <h2 className="text-xl font-semibold">Actionable Insights</h2>
        {insights.map((insight) => (
          <Card key={insight.id} className="hover:shadow-md transition-shadow">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-3">
                  <div className={`p-2 rounded-lg ${getImpactColor(insight.impact)}`}>
                    {getImpactIcon(insight.impact)}
                  </div>
                  <div>
                    <CardTitle className="text-lg">{insight.title}</CardTitle>
                    <CardDescription className="mt-1">
                      {insight.description}
                    </CardDescription>
                  </div>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-medium ${getImpactColor(insight.impact)}`}>
                  {insight.impact}
                </span>
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div className="flex gap-4">
                  {insight.metadata?.potentialSavings && (
                    <div>
                      <p className="text-sm text-gray-500">Potential Savings</p>
                      <p className="text-lg font-bold text-secondary">
                        {formatCurrency(insight.metadata.potentialSavings as number, user.company?.currency)}
                      </p>
                    </div>
                  )}
                  {insight.metadata?.roi && (
                    <div>
                      <p className="text-sm text-gray-500">ROI Impact</p>
                      <p className="text-lg font-bold text-primary">
                        {insight.metadata.roi}
                      </p>
                    </div>
                  )}
                </div>
                <div className="flex gap-2">
                  <Button size="sm" variant="outline">
                    <XCircle className="w-4 h-4 mr-2" />
                    Dismiss
                  </Button>
                  <Button size="sm">
                    <CheckCircle className="w-4 h-4 mr-2" />
                    Take Action
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Vendor Optimization */}
      <Card>
        <CardHeader>
          <CardTitle>Vendor Optimization Recommendations</CardTitle>
          <CardDescription>Switch to these alternatives to save money</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div>
                <p className="font-semibold">Cloud Hosting</p>
                <p className="text-sm text-gray-600">Current: AWS</p>
              </div>
              <div className="text-right">
                <p className="text-sm text-gray-500">Potential Alternative: DigitalOcean</p>
                <p className="font-bold text-secondary">Save ~$200/month</p>
              </div>
            </div>
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div>
                <p className="font-semibold">Email Marketing</p>
                <p className="text-sm text-gray-600">Current: Mailchimp</p>
              </div>
              <div className="text-right">
                <p className="text-sm text-gray-500">Potential Alternative: SendGrid</p>
                <p className="font-bold text-secondary">Save ~$150/month</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="flex gap-4">
        <Button>Generate New Insights</Button>
        <Button variant="outline">Export Report</Button>
      </div>
    </div>
  )
}

