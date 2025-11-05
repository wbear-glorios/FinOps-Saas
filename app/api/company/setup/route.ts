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

    const body = await request.json()
    const { name, industry, businessType, currency } = body

    if (!name || !industry || !businessType) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      )
    }

    // Create company
    const company = await prisma.company.create({
      data: {
        name,
        industry,
        businessType,
        currency: currency || "USD",
        subscriptionTier: "FREE",
      }
    })

    // Update user with company
    await prisma.user.update({
      where: { email: session.user.email },
      data: { 
        companyId: company.id,
        role: "ADMIN"
      }
    })

    return NextResponse.json(
      { company },
      { status: 201 }
    )
  } catch (error) {
    console.error("Company setup error:", error)
    return NextResponse.json(
      { error: "Something went wrong" },
      { status: 500 }
    )
  }
}

