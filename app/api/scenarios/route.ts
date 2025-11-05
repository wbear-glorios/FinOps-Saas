import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/app/api/auth/[...nextauth]/route"
import { prisma } from "@/lib/prisma"

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.email) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      )
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email }
    })

    if (!user?.companyId) {
      return NextResponse.json(
        { error: "Company not found" },
        { status: 400 }
      )
    }

    const body = await request.json()
    const {
      name,
      revenueGrowthRate,
      expenseChangeRate,
      additionalCosts,
      projectedRevenue,
      projectedExpenses,
      projectedProfit,
      timeframe,
      description
    } = body

    if (!name || revenueGrowthRate === undefined || expenseChangeRate === undefined) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      )
    }

    const scenario = await prisma.scenario.create({
      data: {
        companyId: user.companyId,
        name,
        description: description || "",
        revenueGrowthRate: parseFloat(revenueGrowthRate),
        expenseChangeRate: parseFloat(expenseChangeRate),
        additionalCosts: parseFloat(additionalCosts) || 0,
        projectedRevenue: parseFloat(projectedRevenue),
        projectedExpenses: parseFloat(projectedExpenses),
        projectedProfit: parseFloat(projectedProfit),
        timeframe: parseInt(timeframe) || 90
      }
    })

    return NextResponse.json(
      { scenario },
      { status: 201 }
    )
  } catch (error) {
    console.error("Scenario creation error:", error)
    return NextResponse.json(
      { error: "Something went wrong" },
      { status: 500 }
    )
  }
}

export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.email) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      )
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email }
    })

    if (!user?.companyId) {
      return NextResponse.json(
        { error: "Company not found" },
        { status: 400 }
      )
    }

    const scenarios = await prisma.scenario.findMany({
      where: { companyId: user.companyId },
      orderBy: { createdAt: 'desc' }
    })

    return NextResponse.json({ scenarios })
  } catch (error) {
    console.error("Fetch scenarios error:", error)
    return NextResponse.json(
      { error: "Something went wrong" },
      { status: 500 }
    )
  }
}

