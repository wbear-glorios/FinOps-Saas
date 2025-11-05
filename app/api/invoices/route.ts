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
      clientName,
      clientEmail,
      clientAddress,
      amount,
      issueDate,
      dueDate,
      items,
      notes
    } = body

    if (!clientName || !clientEmail || !amount || !issueDate || !dueDate) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      )
    }

    // Generate invoice number
    const invoiceCount = await prisma.invoice.count({
      where: { companyId: user.companyId }
    })
    const invoiceNumber = `INV-${String(invoiceCount + 1).padStart(5, '0')}`

    // Create invoice
    const invoice = await prisma.invoice.create({
      data: {
        invoiceNumber,
        companyId: user.companyId,
        createdById: user.id,
        clientName,
        clientEmail,
        clientAddress: clientAddress || "",
        amount: parseFloat(amount),
        issueDate: new Date(issueDate),
        dueDate: new Date(dueDate),
        items: items || [],
        notes: notes || "",
        status: "DRAFT"
      }
    })

    return NextResponse.json(
      { invoice },
      { status: 201 }
    )
  } catch (error) {
    console.error("Invoice creation error:", error)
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

    const invoices = await prisma.invoice.findMany({
      where: { companyId: user.companyId },
      orderBy: { issueDate: 'desc' }
    })

    return NextResponse.json({ invoices })
  } catch (error) {
    console.error("Fetch invoices error:", error)
    return NextResponse.json(
      { error: "Something went wrong" },
      { status: 500 }
    )
  }
}

