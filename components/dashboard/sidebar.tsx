"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { 
  LayoutDashboard, 
  FileText, 
  Receipt, 
  TrendingUp, 
  Lightbulb,
  Settings,
  LineChart,
  DollarSign
} from "lucide-react"

const routes = [
  {
    label: "Dashboard",
    icon: LayoutDashboard,
    href: "/dashboard",
    color: "text-sky-500"
  },
  {
    label: "Invoices",
    icon: FileText,
    href: "/dashboard/invoices",
    color: "text-violet-500"
  },
  {
    label: "Expenses",
    icon: Receipt,
    href: "/dashboard/expenses",
    color: "text-pink-700"
  },
  {
    label: "Forecast",
    icon: TrendingUp,
    href: "/dashboard/forecast",
    color: "text-emerald-500"
  },
  {
    label: "Scenario Planning",
    icon: LineChart,
    href: "/dashboard/scenarios",
    color: "text-orange-500"
  },
  {
    label: "ROI Insights",
    icon: Lightbulb,
    href: "/dashboard/insights",
    color: "text-yellow-500"
  },
  {
    label: "Settings",
    icon: Settings,
    href: "/dashboard/settings",
    color: "text-gray-500"
  },
]

export function Sidebar() {
  const pathname = usePathname()

  return (
    <div className="space-y-4 py-4 flex flex-col h-full bg-[#111827] text-white">
      <div className="px-3 py-2 flex-1">
        <Link href="/dashboard" className="flex items-center pl-3 mb-14">
          <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center mr-3">
            <DollarSign className="w-6 h-6 text-white" />
          </div>
          <h1 className="text-2xl font-bold">FinOps</h1>
        </Link>
        <div className="space-y-1">
          {routes.map((route) => (
            <Link
              key={route.href}
              href={route.href}
              className={cn(
                "text-sm group flex p-3 w-full justify-start font-medium cursor-pointer hover:text-white hover:bg-white/10 rounded-lg transition",
                pathname === route.href ? "text-white bg-white/10" : "text-zinc-400",
              )}
            >
              <div className="flex items-center flex-1">
                <route.icon className={cn("h-5 w-5 mr-3", route.color)} />
                {route.label}
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}

