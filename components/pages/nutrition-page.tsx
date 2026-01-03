"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Apple, Package, Plus, BookOpen, Trash2, Calendar, Bell } from "lucide-react"
import { PageHeader } from "@/components/page-header"
import { SectionCard } from "@/components/section-card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { saveToStorage, loadFromStorage, getUgandaTime } from "@/lib/storage"
import { useToast } from "@/hooks/use-toast"

interface Supply {
  id: string
  name: string
  dateAdded: string
  quantity: string
}

interface Recipe {
  id: string
  name: string
  month: string
  year: number
}

export function NutritionPage() {
  const [supplies, setSupplies] = useState<Supply[]>([])
  const [recipes, setRecipes] = useState<Recipe[]>([])
  const [supplyOpen, setSupplyOpen] = useState(false)
  const [recipeOpen, setRecipeOpen] = useState(false)
  const [lastRecipeCheck, setLastRecipeCheck] = useState<string>("")
  const { toast } = useToast()

  // Load data on mount
  useEffect(() => {
    setSupplies(loadFromStorage("nutrition-supplies", []))
    setRecipes(loadFromStorage("nutrition-recipes", []))
    setLastRecipeCheck(loadFromStorage("last-recipe-check", ""))
  }, [])

  // Check for monthly recipe reminder
  useEffect(() => {
    const now = getUgandaTime()
    const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`

    if (lastRecipeCheck !== currentMonth) {
      toast({
        title: "Monthly Recipe Reminder",
        description: "Have you learned 1-2 new recipes this month?",
      })
      setLastRecipeCheck(currentMonth)
      saveToStorage("last-recipe-check", currentMonth)
    }
  }, [lastRecipeCheck, toast])

  const addSupply = (name: string, quantity: string) => {
    const newSupply: Supply = {
      id: Date.now().toString(),
      name,
      dateAdded: new Date().toISOString(),
      quantity,
    }
    const updated = [...supplies, newSupply]
    setSupplies(updated)
    saveToStorage("nutrition-supplies", updated)
    toast({
      title: "Supply Added",
      description: `${name} added to pantry tracking`,
    })
  }

  const deleteSupply = (id: string) => {
    const updated = supplies.filter((s) => s.id !== id)
    setSupplies(updated)
    saveToStorage("nutrition-supplies", updated)
    toast({
      title: "Supply Removed",
      description: "Supply removed from tracking",
    })
  }

  const addRecipe = (name: string) => {
    const now = getUgandaTime()
    const newRecipe: Recipe = {
      id: Date.now().toString(),
      name,
      month: now.toLocaleString("en-US", { month: "long" }),
      year: now.getFullYear(),
    }
    const updated = [...recipes, newRecipe]
    setRecipes(updated)
    saveToStorage("nutrition-recipes", updated)
    toast({
      title: "Recipe Added",
      description: `${name} saved to your collection`,
    })
  }

  const deleteRecipe = (id: string) => {
    const updated = recipes.filter((r) => r.id !== id)
    setRecipes(updated)
    saveToStorage("nutrition-recipes", updated)
    toast({
      title: "Recipe Removed",
      description: "Recipe removed from collection",
    })
  }

  // Group recipes by month/year
  const groupedRecipes = recipes.reduce(
    (acc, recipe) => {
      const key = `${recipe.month} ${recipe.year}`
      if (!acc[key]) acc[key] = []
      acc[key].push(recipe)
      return acc
    },
    {} as Record<string, Recipe[]>,
  )

  return (
    <div className="min-h-screen">
      <PageHeader icon={Apple} title="Nutrition Support" description="Track supplies and recipes" />

      <div className="px-4 sm:px-6 pb-6 space-y-4">
        {/* Supplies Tracking */}
        <SectionCard title="Supplies Tracking" description="Track pantry and grocery supplies over time">
          <div className="space-y-3">
            {supplies.length === 0 ? (
              <p className="text-sm text-muted-foreground">No supplies being tracked</p>
            ) : (
              supplies.map((supply) => {
                const daysSince = Math.floor(
                  (getUgandaTime().getTime() - new Date(supply.dateAdded).getTime()) / (1000 * 60 * 60 * 24),
                )
                return (
                  <div
                    key={supply.id}
                    className="flex items-center justify-between p-3 bg-muted/50 rounded-lg border border-border/50"
                  >
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-primary/10 rounded-lg">
                        <Package className="w-4 h-4 text-primary" />
                      </div>
                      <div>
                        <p className="font-medium text-sm">{supply.name}</p>
                        <p className="text-xs text-muted-foreground">{supply.quantity}</p>
                        <Badge variant="secondary" className="mt-1 text-xs">
                          Added {daysSince} days ago
                        </Badge>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => deleteSupply(supply.id)}
                      className="text-destructive hover:text-destructive hover:bg-destructive/10"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                )
              })
            )}

            <Dialog open={supplyOpen} onOpenChange={setSupplyOpen}>
              <DialogTrigger asChild>
                <Button className="w-full bg-transparent" variant="outline">
                  <Plus className="w-4 h-4 mr-2" />
                  Add Supply
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Add Supply</DialogTitle>
                </DialogHeader>
                <AddSupplyForm
                  onSubmit={(name, quantity) => {
                    addSupply(name, quantity)
                    setSupplyOpen(false)
                  }}
                />
              </DialogContent>
            </Dialog>
          </div>
        </SectionCard>

        {/* Recipe Learning Tracker */}
        <SectionCard
          title="Recipe Learning Tracker"
          description="Track new recipes you learn each month"
          className="border-accent/30"
        >
          <div className="space-y-3">
            <div className="flex items-center gap-2 p-2 bg-accent/10 rounded-lg text-sm">
              <Bell className="w-4 h-4 text-accent" />
              <span className="text-accent-foreground">Monthly reminder active</span>
            </div>

            {Object.keys(groupedRecipes).length === 0 ? (
              <p className="text-sm text-muted-foreground">No recipes tracked yet</p>
            ) : (
              <div className="space-y-4">
                {Object.entries(groupedRecipes)
                  .sort(([a], [b]) => b.localeCompare(a))
                  .map(([period, periodRecipes]) => (
                    <div key={period}>
                      <div className="flex items-center gap-2 mb-2">
                        <Calendar className="w-4 h-4 text-secondary" />
                        <h4 className="font-semibold text-sm text-secondary">{period}</h4>
                        <Badge variant="outline" className="text-xs">
                          {periodRecipes.length} recipe{periodRecipes.length !== 1 ? "s" : ""}
                        </Badge>
                      </div>
                      <div className="space-y-2 ml-6">
                        {periodRecipes.map((recipe) => (
                          <div
                            key={recipe.id}
                            className="flex items-center justify-between p-2 bg-muted/50 rounded-lg border border-border/50"
                          >
                            <div className="flex items-center gap-2">
                              <BookOpen className="w-4 h-4 text-muted-foreground" />
                              <p className="text-sm font-medium">{recipe.name}</p>
                            </div>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => deleteRecipe(recipe.id)}
                              className="text-destructive hover:text-destructive hover:bg-destructive/10"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
              </div>
            )}

            <Dialog open={recipeOpen} onOpenChange={setRecipeOpen}>
              <DialogTrigger asChild>
                <Button className="w-full bg-transparent" variant="outline">
                  <Plus className="w-4 h-4 mr-2" />
                  Add Recipe
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Add Recipe Learned</DialogTitle>
                </DialogHeader>
                <AddRecipeForm
                  onSubmit={(name) => {
                    addRecipe(name)
                    setRecipeOpen(false)
                  }}
                />
              </DialogContent>
            </Dialog>
          </div>
        </SectionCard>
      </div>
    </div>
  )
}

function AddSupplyForm({ onSubmit }: { onSubmit: (name: string, quantity: string) => void }) {
  const [name, setName] = useState("")
  const [quantity, setQuantity] = useState("")

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (name) {
      onSubmit(name, quantity || "Not specified")
      setName("")
      setQuantity("")
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="supply-name">Supply Name</Label>
        <Input
          id="supply-name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g., Rice, Cooking Oil"
          required
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="supply-quantity">Quantity (optional)</Label>
        <Input
          id="supply-quantity"
          value={quantity}
          onChange={(e) => setQuantity(e.target.value)}
          placeholder="e.g., 5kg, 2 bottles"
        />
      </div>
      <Button type="submit" className="w-full">
        Add Supply
      </Button>
    </form>
  )
}

function AddRecipeForm({ onSubmit }: { onSubmit: (name: string) => void }) {
  const [name, setName] = useState("")

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (name) {
      onSubmit(name)
      setName("")
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="recipe-name">Recipe Name</Label>
        <Input
          id="recipe-name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g., Matoke Stew, Rolex"
          required
        />
      </div>
      <Button type="submit" className="w-full">
        Add Recipe
      </Button>
    </form>
  )
}
