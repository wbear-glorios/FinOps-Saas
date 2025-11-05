"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Plus, TrendingUp, TrendingDown } from "lucide-react"
import { formatCurrency } from "@/lib/utils"

interface Scenario {
  id: string
  name: string
  revenueGrowthRate: number
  expenseChangeRate: number
  additionalCosts: number
  projectedRevenue: number
  projectedExpenses: number
  projectedProfit: number
  timeframe: number
}

export default function ScenariosPage() {
  const [scenarios, setScenarios] = useState<Scenario[]>([])
  const [isCreating, setIsCreating] = useState(false)
  const [baseRevenue, setBaseRevenue] = useState(50000)
  const [baseExpenses, setBaseExpenses] = useState(30000)

  const [newScenario, setNewScenario] = useState({
    name: "",
    revenueGrowthRate: 0,
    expenseChangeRate: 0,
    additionalCosts: 0,
    timeframe: 90
  })

  useEffect(() => {
    loadScenarios()
  }, [])

  const loadScenarios = async () => {
    try {
      const response = await fetch("/api/scenarios")
      if (response.ok) {
        const data = await response.json()
        setScenarios(data.scenarios || [])
      }
    } catch (error) {
      console.error("Failed to load scenarios:", error)
    }
  }

  const calculateProjections = (
    revenue: number,
    expenses: number,
    revenueGrowth: number,
    expenseChange: number,
    additionalCosts: number,
    timeframe: number
  ) => {
    const months = timeframe / 30
    const projectedRevenue = revenue * (1 + revenueGrowth / 100) * months
    const projectedExpenses = (expenses * (1 + expenseChange / 100) + additionalCosts) * months
    const projectedProfit = projectedRevenue - projectedExpenses

    return { projectedRevenue, projectedExpenses, projectedProfit }
  }

  const handleCreateScenario = async () => {
    const { projectedRevenue, projectedExpenses, projectedProfit } = calculateProjections(
      baseRevenue,
      baseExpenses,
      newScenario.revenueGrowthRate,
      newScenario.expenseChangeRate,
      newScenario.additionalCosts,
      newScenario.timeframe
    )

    try {
      const response = await fetch("/api/scenarios", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...newScenario,
          projectedRevenue,
          projectedExpenses,
          projectedProfit
        })
      })

      if (response.ok) {
        await loadScenarios()
        setIsCreating(false)
        setNewScenario({
          name: "",
          revenueGrowthRate: 0,
          expenseChangeRate: 0,
          additionalCosts: 0,
          timeframe: 90
        })
      }
    } catch (error) {
      console.error("Failed to create scenario:", error)
    }
  }

  const presetScenarios = [
    {
      name: "Best Case",
      revenueGrowthRate: 25,
      expenseChangeRate: 5,
      additionalCosts: 0
    },
    {
      name: "Expected Case",
      revenueGrowthRate: 10,
      expenseChangeRate: 8,
      additionalCosts: 0
    },
    {
      name: "Worst Case",
      revenueGrowthRate: -10,
      expenseChangeRate: 15,
      additionalCosts: 5000
    }
  ]

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Scenario Planning</h1>
          <p className="text-gray-500">Model different business scenarios to plan ahead</p>
        </div>
        <Button onClick={() => setIsCreating(!isCreating)} className="gap-2">
          <Plus className="w-4 h-4" />
          New Scenario
        </Button>
      </div>

      {/* Base Assumptions */}
      <Card>
        <CardHeader>
          <CardTitle>Base Assumptions</CardTitle>
          <CardDescription>Current monthly averages</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="baseRevenue">Monthly Revenue</Label>
              <Input
                id="baseRevenue"
                type="number"
                value={baseRevenue}
                onChange={(e) => setBaseRevenue(parseFloat(e.target.value))}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="baseExpenses">Monthly Expenses</Label>
              <Input
                id="baseExpenses"
                type="number"
                value={baseExpenses}
                onChange={(e) => setBaseExpenses(parseFloat(e.target.value))}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Create New Scenario */}
      {isCreating && (
        <Card>
          <CardHeader>
            <CardTitle>Create New Scenario</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Scenario Name</Label>
              <Input
                id="name"
                value={newScenario.name}
                onChange={(e) => setNewScenario({ ...newScenario, name: e.target.value })}
                placeholder="e.g. New Product Launch"
              />
            </div>

            <div className="grid md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="revenueGrowth">Revenue Growth (%)</Label>
                <Input
                  id="revenueGrowth"
                  type="number"
                  value={newScenario.revenueGrowthRate}
                  onChange={(e) => setNewScenario({ ...newScenario, revenueGrowthRate: parseFloat(e.target.value) })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="expenseChange">Expense Change (%)</Label>
                <Input
                  id="expenseChange"
                  type="number"
                  value={newScenario.expenseChangeRate}
                  onChange={(e) => setNewScenario({ ...newScenario, expenseChangeRate: parseFloat(e.target.value) })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="additionalCosts">Additional Monthly Costs</Label>
                <Input
                  id="additionalCosts"
                  type="number"
                  value={newScenario.additionalCosts}
                  onChange={(e) => setNewScenario({ ...newScenario, additionalCosts: parseFloat(e.target.value) })}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="timeframe">Timeframe (days)</Label>
              <Input
                id="timeframe"
                type="number"
                value={newScenario.timeframe}
                onChange={(e) => setNewScenario({ ...newScenario, timeframe: parseInt(e.target.value) })}
              />
            </div>

            <div className="flex gap-2">
              <Button onClick={handleCreateScenario}>Create Scenario</Button>
              <Button variant="outline" onClick={() => setIsCreating(false)}>Cancel</Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Quick Presets */}
      <div>
        <h2 className="text-xl font-semibold mb-4">Quick Scenarios</h2>
        <div className="grid md:grid-cols-3 gap-4">
          {presetScenarios.map((preset) => {
            const { projectedRevenue, projectedExpenses, projectedProfit } = calculateProjections(
              baseRevenue,
              baseExpenses,
              preset.revenueGrowthRate,
              preset.expenseChangeRate,
              preset.additionalCosts,
              90
            )

            return (
              <Card key={preset.name}>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    {preset.name}
                    {projectedProfit >= 0 ? (
                      <TrendingUp className="w-5 h-5 text-secondary" />
                    ) : (
                      <TrendingDown className="w-5 h-5 text-destructive" />
                    )}
                  </CardTitle>
                  <CardDescription>90-day projection</CardDescription>
                </CardHeader>
                <CardContent className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Revenue Growth:</span>
                    <span className="font-semibold">{preset.revenueGrowthRate}%</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Revenue:</span>
                    <span className="font-semibold text-secondary">
                      {formatCurrency(projectedRevenue)}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Expenses:</span>
                    <span className="font-semibold text-orange-500">
                      {formatCurrency(projectedExpenses)}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm pt-2 border-t">
                    <span className="font-medium">Net Profit:</span>
                    <span className={`font-bold ${projectedProfit >= 0 ? 'text-secondary' : 'text-destructive'}`}>
                      {formatCurrency(projectedProfit)}
                    </span>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      </div>

      {/* Saved Scenarios */}
      {scenarios.length > 0 && (
        <div>
          <h2 className="text-xl font-semibold mb-4">Saved Scenarios</h2>
          <div className="grid md:grid-cols-2 gap-4">
            {scenarios.map((scenario) => (
              <Card key={scenario.id}>
                <CardHeader>
                  <CardTitle>{scenario.name}</CardTitle>
                  <CardDescription>{scenario.timeframe} days projection</CardDescription>
                </CardHeader>
                <CardContent className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Projected Revenue:</span>
                    <span className="font-semibold text-secondary">
                      {formatCurrency(scenario.projectedRevenue)}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Projected Expenses:</span>
                    <span className="font-semibold text-orange-500">
                      {formatCurrency(scenario.projectedExpenses)}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm pt-2 border-t">
                    <span className="font-medium">Projected Profit:</span>
                    <span className={`font-bold ${scenario.projectedProfit >= 0 ? 'text-secondary' : 'text-destructive'}`}>
                      {formatCurrency(scenario.projectedProfit)}
                    </span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

