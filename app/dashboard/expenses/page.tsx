import { getServerSession } from "next-auth"
import { authOptions } from "@/app/api/auth/[...nextauth]/route"
import { redirect } from "next/navigation"
import { prisma } from "@/lib/prisma"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"
import Link from "next/link"
import { formatCurrency, formatDate } from "@/lib/utils"

async function getExpenses(companyId: string) {
  const expenses = await prisma.expense.findMany({
    where: { companyId },
    orderBy: { date: 'desc' },
    take: 100
  })

  const totalExpenses = expenses.reduce((sum, exp) => sum + exp.amount, 0)

  const byCategory = expenses.reduce((acc, exp) => {
    acc[exp.category] = (acc[exp.category] || 0) + exp.amount
    return acc
  }, {} as Record<string, number>)

  return { expenses, totalExpenses, byCategory }
}

export default async function ExpensesPage() {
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

  const { expenses, totalExpenses, byCategory } = await getExpenses(user.companyId)

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Expenses</h1>
          <p className="text-gray-500">Track and manage all your business expenses</p>
        </div>
        <Link href="/dashboard/expenses/new">
          <Button className="gap-2">
            <Plus className="w-4 h-4" />
            Record Expense
          </Button>
        </Link>
      </div>

      {/* Summary */}
      <Card>
        <CardHeader>
          <CardTitle>Total Expenses</CardTitle>
          <CardDescription>All-time expense tracking</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold mb-4">
            {formatCurrency(totalExpenses, user.company?.currency)}
          </div>
          <div className="space-y-2">
            <p className="text-sm font-medium">By Category:</p>
            {Object.entries(byCategory)
              .sort(([, a], [, b]) => b - a)
              .map(([category, amount]) => (
                <div key={category} className="flex justify-between text-sm">
                  <span className="text-gray-600">{category}</span>
                  <span className="font-semibold">{formatCurrency(amount, user.company?.currency)}</span>
                </div>
              ))}
          </div>
        </CardContent>
      </Card>

      {/* Expenses List */}
      <Card>
        <CardHeader>
          <CardTitle>All Expenses</CardTitle>
          <CardDescription>Complete expense history</CardDescription>
        </CardHeader>
        <CardContent>
          {expenses.length === 0 ? (
            <div className="text-center py-12">
              <h3 className="text-lg font-semibold mb-2">No expenses yet</h3>
              <p className="text-gray-500 mb-4">Start tracking your expenses</p>
              <Link href="/dashboard/expenses/new">
                <Button>Record First Expense</Button>
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-3 px-4">Date</th>
                    <th className="text-left py-3 px-4">Vendor</th>
                    <th className="text-left py-3 px-4">Category</th>
                    <th className="text-left py-3 px-4">Description</th>
                    <th className="text-left py-3 px-4">Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {expenses.map((expense) => (
                    <tr key={expense.id} className="border-b hover:bg-gray-50">
                      <td className="py-3 px-4 text-sm">{formatDate(expense.date)}</td>
                      <td className="py-3 px-4 font-medium">{expense.vendor}</td>
                      <td className="py-3 px-4">
                        <span className="px-2 py-1 bg-gray-100 rounded text-xs">
                          {expense.category}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-sm text-gray-600">
                        {expense.description || "-"}
                      </td>
                      <td className="py-3 px-4 font-semibold">
                        {formatCurrency(expense.amount, expense.currency)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

