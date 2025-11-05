import { getServerSession } from "next-auth"
import { authOptions } from "@/app/api/auth/[...nextauth]/route"
import { redirect } from "next/navigation"
import { prisma } from "@/lib/prisma"
import { StatCard } from "@/components/dashboard/stat-card"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { 
  DollarSign, 
  TrendingUp, 
  TrendingDown, 
  Clock,
  FileText,
  Receipt,
  Plus
} from "lucide-react"
import { formatCurrency, calculatePercentageChange } from "@/lib/utils"
import Link from "next/link"

async function getDashboardData(companyId: string) {
  const now = new Date()
  const firstDayCurrentMonth = new Date(now.getFullYear(), now.getMonth(), 1)
  const firstDayLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1)
  const lastDayLastMonth = new Date(now.getFullYear(), now.getMonth(), 0)

  // Get current month invoices
  const currentMonthInvoices = await prisma.invoice.findMany({
    where: {
      companyId,
      issueDate: {
        gte: firstDayCurrentMonth
      }
    }
  })

  // Get last month invoices
  const lastMonthInvoices = await prisma.invoice.findMany({
    where: {
      companyId,
      issueDate: {
        gte: firstDayLastMonth,
        lte: lastDayLastMonth
      }
    }
  })

  // Get current month expenses
  const currentMonthExpenses = await prisma.expense.findMany({
    where: {
      companyId,
      date: {
        gte: firstDayCurrentMonth
      }
    }
  })

  // Get last month expenses
  const lastMonthExpenses = await prisma.expense.findMany({
    where: {
      companyId,
      date: {
        gte: firstDayLastMonth,
        lte: lastDayLastMonth
      }
    }
  })

  // Calculate totals
  const currentRevenue = currentMonthInvoices
    .filter(inv => inv.status === "PAID")
    .reduce((sum, inv) => sum + inv.amount, 0)
  
  const lastRevenue = lastMonthInvoices
    .filter(inv => inv.status === "PAID")
    .reduce((sum, inv) => sum + inv.amount, 0)

  const currentExpenseTotal = currentMonthExpenses
    .reduce((sum, exp) => sum + exp.amount, 0)
  
  const lastExpenseTotal = lastMonthExpenses
    .reduce((sum, exp) => sum + exp.amount, 0)

  const currentProfit = currentRevenue - currentExpenseTotal
  const lastProfit = lastRevenue - lastExpenseTotal

  // Get overdue invoices
  const overdueInvoices = await prisma.invoice.findMany({
    where: {
      companyId,
      status: {
        in: ["SENT", "OVERDUE"]
      },
      dueDate: {
        lt: now
      }
    },
    take: 5,
    orderBy: {
      dueDate: 'asc'
    }
  })

  // Get recent expenses
  const recentExpenses = await prisma.expense.findMany({
    where: {
      companyId
    },
    take: 5,
    orderBy: {
      date: 'desc'
    }
  })

  // Calculate AR/AP
  const accountsReceivable = await prisma.invoice.aggregate({
    where: {
      companyId,
      status: {
        in: ["SENT", "OVERDUE"]
      }
    },
    _sum: {
      amount: true
    }
  })

  return {
    currentRevenue,
    lastRevenue,
    currentExpenseTotal,
    lastExpenseTotal,
    currentProfit,
    lastProfit,
    overdueInvoices,
    recentExpenses,
    accountsReceivable: accountsReceivable._sum.amount || 0,
    revenueChange: calculatePercentageChange(currentRevenue, lastRevenue),
    expenseChange: calculatePercentageChange(currentExpenseTotal, lastExpenseTotal),
    profitChange: calculatePercentageChange(currentProfit, lastProfit)
  }
}

export default async function DashboardPage() {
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

  const data = await getDashboardData(user.companyId)

  return (
    <div className="space-y-8">
      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Revenue"
          value={formatCurrency(data.currentRevenue, user.company?.currency)}
          change={`${data.revenueChange > 0 ? '+' : ''}${data.revenueChange.toFixed(1)}% from last month`}
          changeType={data.revenueChange >= 0 ? "positive" : "negative"}
          icon={DollarSign}
          iconColor="text-secondary"
        />
        <StatCard
          title="Total Expenses"
          value={formatCurrency(data.currentExpenseTotal, user.company?.currency)}
          change={`${data.expenseChange > 0 ? '+' : ''}${data.expenseChange.toFixed(1)}% from last month`}
          changeType={data.expenseChange <= 0 ? "positive" : "negative"}
          icon={TrendingDown}
          iconColor="text-orange-500"
        />
        <StatCard
          title="Net Profit"
          value={formatCurrency(data.currentProfit, user.company?.currency)}
          change={`${data.profitChange > 0 ? '+' : ''}${data.profitChange.toFixed(1)}% from last month`}
          changeType={data.currentProfit >= 0 ? "positive" : "negative"}
          icon={TrendingUp}
          iconColor="text-primary"
        />
        <StatCard
          title="Accounts Receivable"
          value={formatCurrency(data.accountsReceivable, user.company?.currency)}
          change="Pending invoices"
          changeType="neutral"
          icon={Clock}
          iconColor="text-accent"
        />
      </div>

      {/* Quick Actions */}
      <div className="flex gap-4">
        <Link href="/dashboard/invoices/new">
          <Button className="gap-2">
            <Plus className="w-4 h-4" />
            Add Invoice
          </Button>
        </Link>
        <Link href="/dashboard/expenses/new">
          <Button variant="outline" className="gap-2">
            <Plus className="w-4 h-4" />
            Record Expense
          </Button>
        </Link>
      </div>

      {/* Charts and Tables */}
      <div className="grid gap-4 md:grid-cols-2">
        {/* Overdue Invoices */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="w-5 h-5" />
              Overdue Invoices
            </CardTitle>
            <CardDescription>
              Invoices that need attention
            </CardDescription>
          </CardHeader>
          <CardContent>
            {data.overdueInvoices.length === 0 ? (
              <p className="text-sm text-gray-500 text-center py-4">No overdue invoices</p>
            ) : (
              <div className="space-y-4">
                {data.overdueInvoices.map((invoice) => (
                  <div key={invoice.id} className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium">{invoice.clientName}</p>
                      <p className="text-xs text-gray-500">
                        Due: {new Date(invoice.dueDate).toLocaleDateString()}
                      </p>
                    </div>
                    <span className="text-sm font-semibold">
                      {formatCurrency(invoice.amount, invoice.currency)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent Expenses */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Receipt className="w-5 h-5" />
              Recent Expenses
            </CardTitle>
            <CardDescription>
              Your latest expenses
            </CardDescription>
          </CardHeader>
          <CardContent>
            {data.recentExpenses.length === 0 ? (
              <p className="text-sm text-gray-500 text-center py-4">No expenses recorded</p>
            ) : (
              <div className="space-y-4">
                {data.recentExpenses.map((expense) => (
                  <div key={expense.id} className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium">{expense.vendor}</p>
                      <p className="text-xs text-gray-500">{expense.category}</p>
                    </div>
                    <span className="text-sm font-semibold">
                      {formatCurrency(expense.amount, expense.currency)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

