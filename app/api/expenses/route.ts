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
      vendor,
      amount,
      category,
      description,
      date,
      isRecurring,
      recurringFrequency
    } = body

    if (!vendor || !amount || !category || !date) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      )
    }

    // Create expense
    const expense = await prisma.expense.create({
      data: {
        companyId: user.companyId,
        createdById: user.id,
        vendor,
        amount: parseFloat(amount),
        category,
        description: description || "",
        date: new Date(date),
        isRecurring: isRecurring || false,
        recurringFrequency: recurringFrequency || null
      }
    })

    return NextResponse.json(
      { expense },
      { status: 201 }
    )
  } catch (error) {
    console.error("Expense creation error:", error)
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

    const expenses = await prisma.expense.findMany({
      where: { companyId: user.companyId },
      orderBy: { date: 'desc' }
    })

    return NextResponse.json({ expenses })
  } catch (error) {
    console.error("Fetch expenses error:", error)
    return NextResponse.json(
      { error: "Something went wrong" },
      { status: 500 }
    )
  }
}

