import { UserRole } from "@prisma/client"
import NextAuth, { DefaultSession } from "next-auth"

declare module "next-auth" {
  interface Session {
    user: {
      role?: UserRole
      companyId?: string
    } & DefaultSession["user"]
  }

  interface User {
    role?: UserRole
    companyId?: string
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    role?: UserRole
    companyId?: string
  }
}

