"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { useSession } from "next-auth/react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { TrendingUp } from "lucide-react"

export default function OnboardingPage() {
  const router = useRouter()
  const { data: session } = useSession()
  const [step, setStep] = useState(1)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")

  const [companyData, setCompanyData] = useState({
    name: "",
    industry: "",
    businessType: "",
    currency: "USD"
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError("")

    try {
      const response = await fetch("/api/company/setup", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(companyData),
      })

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.error || "Something went wrong")
      }

      router.push("/dashboard")
      router.refresh()
    } catch (error: any) {
      setError(error.message)
    } finally {
      setIsLoading(false)
    }
  }

  if (!session) {
    router.push("/auth/signin")
    return null
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary-50 via-white to-accent-50 p-4">
      <Card className="w-full max-w-2xl">
        <CardHeader className="space-y-1 text-center">
          <div className="flex items-center justify-center space-x-2 mb-4">
            <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
              <TrendingUp className="w-6 h-6 text-white" />
            </div>
            <span className="text-2xl font-bold text-primary">FinOps</span>
          </div>
          <CardTitle className="text-2xl">Welcome to FinOps!</CardTitle>
          <CardDescription>
            Let's set up your company profile in a few quick steps
          </CardDescription>
          <div className="flex justify-center space-x-2 mt-4">
            <div className={`h-2 w-16 rounded-full ${step >= 1 ? 'bg-primary' : 'bg-gray-200'}`}></div>
            <div className={`h-2 w-16 rounded-full ${step >= 2 ? 'bg-primary' : 'bg-gray-200'}`}></div>
            <div className={`h-2 w-16 rounded-full ${step >= 3 ? 'bg-primary' : 'bg-gray-200'}`}></div>
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {step === 1 && (
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Company Name</Label>
                  <Input
                    id="name"
                    type="text"
                    placeholder="Acme Inc."
                    value={companyData.name}
                    onChange={(e) => setCompanyData({...companyData, name: e.target.value})}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="industry">Industry</Label>
                  <select
                    id="industry"
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    value={companyData.industry}
                    onChange={(e) => setCompanyData({...companyData, industry: e.target.value})}
                    required
                  >
                    <option value="">Select an industry</option>
                    <option value="Technology">Technology</option>
                    <option value="E-commerce">E-commerce</option>
                    <option value="Consulting">Consulting</option>
                    <option value="Manufacturing">Manufacturing</option>
                    <option value="Healthcare">Healthcare</option>
                    <option value="Finance">Finance</option>
                    <option value="Education">Education</option>
                    <option value="Retail">Retail</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="businessType">Business Type</Label>
                  <select
                    id="businessType"
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    value={companyData.businessType}
                    onChange={(e) => setCompanyData({...companyData, businessType: e.target.value})}
                    required
                  >
                    <option value="">Select business type</option>
                    <option value="B2B SaaS">B2B SaaS</option>
                    <option value="B2C">B2C</option>
                    <option value="Services">Services</option>
                    <option value="Product">Product</option>
                    <option value="Hybrid">Hybrid</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="currency">Default Currency</Label>
                  <select
                    id="currency"
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    value={companyData.currency}
                    onChange={(e) => setCompanyData({...companyData, currency: e.target.value})}
                    required
                  >
                    <option value="USD">USD - US Dollar</option>
                    <option value="EUR">EUR - Euro</option>
                    <option value="GBP">GBP - British Pound</option>
                    <option value="CAD">CAD - Canadian Dollar</option>
                    <option value="AUD">AUD - Australian Dollar</option>
                  </select>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-4">
                <div className="text-center space-y-4">
                  <h3 className="text-xl font-semibold">Connect Your Data</h3>
                  <p className="text-gray-600">
                    Connect your accounting software or upload data to get started
                  </p>
                  <div className="grid grid-cols-2 gap-4 mt-6">
                    <Button type="button" variant="outline" className="h-20">
                      <div className="text-center">
                        <div className="font-semibold">QuickBooks</div>
                        <div className="text-xs text-gray-500">Connect</div>
                      </div>
                    </Button>
                    <Button type="button" variant="outline" className="h-20">
                      <div className="text-center">
                        <div className="font-semibold">Xero</div>
                        <div className="text-xs text-gray-500">Connect</div>
                      </div>
                    </Button>
                    <Button type="button" variant="outline" className="h-20">
                      <div className="text-center">
                        <div className="font-semibold">Stripe</div>
                        <div className="text-xs text-gray-500">Connect</div>
                      </div>
                    </Button>
                    <Button type="button" variant="outline" className="h-20">
                      <div className="text-center">
                        <div className="font-semibold">Upload CSV</div>
                        <div className="text-xs text-gray-500">Import</div>
                      </div>
                    </Button>
                  </div>
                  <Button 
                    type="button" 
                    variant="ghost" 
                    onClick={() => handleSubmit(new Event('submit') as any)}
                  >
                    Skip for now
                  </Button>
                </div>
              </div>
            )}

            {error && (
              <p className="text-sm text-destructive text-center">{error}</p>
            )}

            <div className="flex justify-between">
              {step > 1 && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setStep(step - 1)}
                  disabled={isLoading}
                >
                  Back
                </Button>
              )}
              {step < 3 ? (
                <Button
                  type="button"
                  onClick={() => setStep(step + 1)}
                  className="ml-auto"
                  disabled={
                    (step === 1 && (!companyData.name || !companyData.industry)) ||
                    (step === 2 && (!companyData.businessType))
                  }
                >
                  Continue
                </Button>
              ) : (
                <Button
                  type="submit"
                  className="ml-auto"
                  disabled={isLoading}
                >
                  {isLoading ? "Setting up..." : "Complete Setup"}
                </Button>
              )}
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}

