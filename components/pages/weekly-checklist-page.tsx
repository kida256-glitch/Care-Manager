"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { CheckSquare, Plus, Trash2, Circle, CheckCircle2 } from "lucide-react"
import { PageHeader } from "@/components/page-header"
import { SectionCard } from "@/components/section-card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { saveToStorage, loadFromStorage, getUgandaTime } from "@/lib/storage"
import { useToast } from "@/hooks/use-toast"

interface ChecklistItem {
  id: string
  task: string
  completed: boolean
}

interface WeeklyChecklistData {
  items: ChecklistItem[]
  lastResetWeek: number
}

export function WeeklyChecklistPage() {
  const [data, setData] = useState<WeeklyChecklistData>({
    items: [],
    lastResetWeek: 0,
  })
  const [dialogOpen, setDialogOpen] = useState(false)
  const { toast } = useToast()

  // Load data on mount
  useEffect(() => {
    setData(
      loadFromStorage("weekly-checklist", {
        items: [],
        lastResetWeek: 0,
      }),
    )
  }, [])

  // Auto-reset checklist every week
  useEffect(() => {
    const now = getUgandaTime()
    const currentWeek = getWeekNumber(now)

    if (data.lastResetWeek !== currentWeek && data.items.length > 0) {
      const resetItems = data.items.map((item) => ({ ...item, completed: false }))
      const updated = { items: resetItems, lastResetWeek: currentWeek }
      setData(updated)
      saveToStorage("weekly-checklist", updated)
      toast({
        title: "Checklist Reset",
        description: "Your weekly checklist has been reset for this week",
      })
    }
  }, [data, toast])

  const addItem = (task: string) => {
    const newItem: ChecklistItem = {
      id: Date.now().toString(),
      task,
      completed: false,
    }
    const updated = {
      ...data,
      items: [...data.items, newItem],
    }
    setData(updated)
    saveToStorage("weekly-checklist", updated)
    toast({
      title: "Task Added",
      description: "Task added to weekly checklist",
    })
  }

  const toggleComplete = (id: string) => {
    const updated = {
      ...data,
      items: data.items.map((item) => (item.id === id ? { ...item, completed: !item.completed } : item)),
    }
    setData(updated)
    saveToStorage("weekly-checklist", updated)
  }

  const deleteItem = (id: string) => {
    const updated = {
      ...data,
      items: data.items.filter((item) => item.id !== id),
    }
    setData(updated)
    saveToStorage("weekly-checklist", updated)
    toast({
      title: "Task Deleted",
      description: "Task removed from checklist",
    })
  }

  const now = getUgandaTime()
  const isSaturday = now.getDay() === 6
  const completedCount = data.items.filter((item) => item.completed).length
  const totalCount = data.items.length

  return (
    <div className="min-h-screen">
      <PageHeader icon={CheckSquare} title="Weekly Household Checklist" description="Your Saturday household tasks" />

      <div className="px-4 sm:px-6 pb-6 space-y-4">
        {/* Saturday Highlight */}
        {isSaturday && (
          <div className="p-4 bg-primary/10 rounded-lg border border-primary/30">
            <div className="flex items-center gap-3">
              <CheckSquare className="w-6 h-6 text-primary" />
              <div>
                <p className="font-bold text-primary text-lg">It's Saturday!</p>
                <p className="text-sm text-muted-foreground">Time to complete your weekly household checklist</p>
              </div>
            </div>
          </div>
        )}

        {/* Progress */}
        {totalCount > 0 && (
          <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
            <span className="text-sm font-medium">Progress</span>
            <Badge variant="secondary">
              {completedCount}/{totalCount} completed
            </Badge>
          </div>
        )}

        {/* Checklist */}
        <SectionCard title="This Week's Tasks" description="Checklist resets every week">
          <div className="space-y-3">
            {data.items.length === 0 ? (
              <p className="text-sm text-muted-foreground">No tasks on your checklist yet</p>
            ) : (
              data.items.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between p-3 bg-muted/50 rounded-lg border border-border/50"
                >
                  <div className="flex items-center gap-3 flex-1">
                    <button onClick={() => toggleComplete(item.id)} className="flex-shrink-0 transition-colors">
                      {item.completed ? (
                        <CheckCircle2 className="w-5 h-5 text-primary" />
                      ) : (
                        <Circle className="w-5 h-5 text-muted-foreground" />
                      )}
                    </button>
                    <p
                      className={`flex-1 ${
                        item.completed ? "line-through text-muted-foreground" : "font-medium text-foreground"
                      }`}
                    >
                      {item.task}
                    </p>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => deleteItem(item.id)}
                    className="text-destructive hover:text-destructive hover:bg-destructive/10 flex-shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              ))
            )}

            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
              <DialogTrigger asChild>
                <Button className="w-full bg-transparent" variant="outline">
                  <Plus className="w-4 h-4 mr-2" />
                  Add Task
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Add Weekly Task</DialogTitle>
                </DialogHeader>
                <AddTaskForm
                  onSubmit={(task) => {
                    addItem(task)
                    setDialogOpen(false)
                  }}
                />
              </DialogContent>
            </Dialog>
          </div>
        </SectionCard>

        {/* Info */}
        <div className="p-4 bg-accent/5 rounded-lg border border-accent/20">
          <p className="text-sm leading-relaxed text-muted-foreground">
            This checklist automatically resets every week. Saturday is highlighted to remind you to complete your
            tasks. Add recurring weekly tasks to keep your household organized.
          </p>
        </div>
      </div>
    </div>
  )
}

function AddTaskForm({ onSubmit }: { onSubmit: (task: string) => void }) {
  const [task, setTask] = useState("")

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (task) {
      onSubmit(task)
      setTask("")
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="checklist-task">Task</Label>
        <Input
          id="checklist-task"
          value={task}
          onChange={(e) => setTask(e.target.value)}
          placeholder="e.g., Deep clean kitchen"
          required
        />
      </div>
      <Button type="submit" className="w-full">
        Add Task
      </Button>
    </form>
  )
}

// Helper function to get week number
function getWeekNumber(date: Date): number {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()))
  const dayNum = d.getUTCDay() || 7
  d.setUTCDate(d.getUTCDate() + 4 - dayNum)
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1))
  return Math.ceil(((d.getTime() - yearStart.getTime()) / 86400000 + 1) / 7)
}
