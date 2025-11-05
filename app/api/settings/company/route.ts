import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/app/api/auth/[...nextauth]/route"
import { prisma } from "@/lib/prisma"

export async function PUT(request: Request) {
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
    const { name, industry, currency } = body

    const company = await prisma.company.update({
      where: { id: user.companyId },
      data: {
        name: name || undefined,
        industry: industry || undefined,
        currency: currency || undefined
      }
    })

    return NextResponse.json({ company })
  } catch (error) {
    console.error("Company update error:", error)
    return NextResponse.json(
      { error: "Something went wrong" },
      { status: 500 }
    )
  }
}

