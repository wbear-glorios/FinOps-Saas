import { getServerSession } from "next-auth"
import { authOptions } from "@/app/api/auth/[...nextauth]/route"
import { redirect } from "next/navigation"
import { prisma } from "@/lib/prisma"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { TrendingUp, AlertTriangle, Calendar } from "lucide-react"
import { formatCurrency } from "@/lib/utils"

async function getForecastData(companyId: string) {
  const now = new Date()
  
  // Get historical data (last 6 months)
  const sixMonthsAgo = new Date(now)
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6)

  const invoices = await prisma.invoice.findMany({
    where: {
      companyId,
      issueDate: { gte: sixMonthsAgo },
      status: "PAID"
    }
  })

  const expenses = await prisma.expense.findMany({
    where: {
      companyId,
      date: { gte: sixMonthsAgo }
    }
  })

  // Calculate averages
  const avgMonthlyRevenue = invoices.reduce((sum, inv) => sum + inv.amount, 0) / 6
  const avgMonthlyExpenses = expenses.reduce((sum, exp) => sum + exp.amount, 0) / 6

  // Get existing forecasts or generate new ones
  let forecasts = await prisma.cashflowForecast.findMany({
    where: {
      companyId,
      forecastDate: { gte: now }
    },
    orderBy: { forecastDate: 'asc' },
    take: 3
  })

  // If no forecasts exist, generate them
  if (forecasts.length === 0) {
    const forecastDates = [30, 60, 90]
    const newForecasts = []

    for (const days of forecastDates) {
      const forecastDate = new Date(now)
      forecastDate.setDate(forecastDate.getDate() + days)

      // Simple AI prediction with growth factor
      const growthFactor = 1.05 // 5% growth assumption
      const predictedInflow = avgMonthlyRevenue * growthFactor
      const predictedOutflow = avgMonthlyExpenses * 1.02 // 2% expense growth

      const forecast = await prisma.cashflowForecast.create({
        data: {
          companyId,
          forecastDate,
          predictedInflow,
          predictedOutflow,
          confidence: 0.75,
          notes: `AI-generated forecast based on ${days}-day historical trends`
        }
      })

      newForecasts.push(forecast)
    }

    forecasts = newForecasts
  }

  // Get pending invoices (accounts receivable)
  const pendingInvoices = await prisma.invoice.findMany({
    where: {
      companyId,
      status: { in: ["SENT", "OVERDUE"] }
    }
  })

  return {
    forecasts,
    avgMonthlyRevenue,
    avgMonthlyExpenses,
    pendingInvoices
  }
}

export default async function ForecastPage() {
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

  const { forecasts, avgMonthlyRevenue, avgMonthlyExpenses, pendingInvoices } = 
    await getForecastData(user.companyId)

  const netCashflow = avgMonthlyRevenue - avgMonthlyExpenses
  const cashRunwayDays = netCashflow > 0 ? 365 : Math.floor((avgMonthlyRevenue * 3) / avgMonthlyExpenses * 30)

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Cash Flow Forecast</h1>
        <p className="text-gray-500">AI-powered predictions for your financial future</p>
      </div>

      {/* Key Metrics */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Monthly Revenue</CardTitle>
            <TrendingUp className="h-4 w-4 text-secondary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatCurrency(avgMonthlyRevenue, user.company?.currency)}
            </div>
            <p className="text-xs text-muted-foreground">Last 6 months average</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Monthly Expenses</CardTitle>
            <TrendingUp className="h-4 w-4 text-orange-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatCurrency(avgMonthlyExpenses, user.company?.currency)}
            </div>
            <p className="text-xs text-muted-foreground">Last 6 months average</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Cash Runway</CardTitle>
            <Calendar className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{cashRunwayDays} days</div>
            <p className="text-xs text-muted-foreground">At current burn rate</p>
          </CardContent>
        </Card>
      </div>

      {/* Forecasts */}
      <Card>
        <CardHeader>
          <CardTitle>30/60/90 Day Forecast</CardTitle>
          <CardDescription>AI-powered cash flow predictions</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            {forecasts.map((forecast, index) => {
              const netFlow = forecast.predictedInflow - forecast.predictedOutflow
              const period = index === 0 ? "30 days" : index === 1 ? "60 days" : "90 days"
              
              return (
                <div key={forecast.id} className="border-l-4 border-primary pl-4">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <h3 className="font-semibold text-lg">{period}</h3>
                      <p className="text-sm text-gray-500">
                        {new Date(forecast.forecastDate).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-gray-500">Net Cash Flow</p>
                      <p className={`text-xl font-bold ${netFlow >= 0 ? 'text-secondary' : 'text-destructive'}`}>
                        {formatCurrency(netFlow, user.company?.currency)}
                      </p>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-gray-500">Predicted Inflow</p>
                      <p className="font-semibold text-secondary">
                        {formatCurrency(forecast.predictedInflow, user.company?.currency)}
                      </p>
                    </div>
                    <div>
                      <p className="text-gray-500">Predicted Outflow</p>
                      <p className="font-semibold text-orange-500">
                        {formatCurrency(forecast.predictedOutflow, user.company?.currency)}
                      </p>
                    </div>
                  </div>
                  
                  <div className="mt-2 flex items-center gap-2">
                    <div className="flex-1 bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-secondary h-2 rounded-full"
                        style={{ width: `${Math.min((forecast.confidence * 100), 100)}%` }}
                      ></div>
                    </div>
                    <span className="text-xs text-gray-500">
                      {Math.round(forecast.confidence * 100)}% confidence
                    </span>
                  </div>
                </div>
              )
            })}
          </div>
        </CardContent>
      </Card>

      {/* Payment Delays Warning */}
      {pendingInvoices.length > 0 && (
        <Card className="border-orange-200 bg-orange-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-orange-800">
              <AlertTriangle className="w-5 h-5" />
              Payment Delay Warning
            </CardTitle>
            <CardDescription>
              Pending invoices that may affect cash flow
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {pendingInvoices.slice(0, 5).map((invoice) => (
                <div key={invoice.id} className="flex justify-between items-center">
                  <div>
                    <p className="font-medium">{invoice.clientName}</p>
                    <p className="text-sm text-gray-600">
                      Due: {new Date(invoice.dueDate).toLocaleDateString()}
                    </p>
                  </div>
                  <span className="font-semibold">
                    {formatCurrency(invoice.amount, invoice.currency)}
                  </span>
                </div>
              ))}
            </div>
            {pendingInvoices.length > 5 && (
              <p className="text-sm text-gray-500 mt-4">
                +{pendingInvoices.length - 5} more pending invoices
              </p>
            )}
          </CardContent>
        </Card>
      )}

      <div className="flex gap-4">
        <Button>Refresh Forecast</Button>
        <Button variant="outline">Export Report</Button>
      </div>
    </div>
  )
}

