"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Home, Sparkles, ShirtIcon, Armchair, Plus, Trash2, CheckCircle2, Circle } from "lucide-react"
import { PageHeader } from "@/components/page-header"
import { SectionCard } from "@/components/section-card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { saveToStorage, loadFromStorage } from "@/lib/storage"
import { useToast } from "@/hooks/use-toast"

interface ScheduleTask {
  id: string
  name: string
  frequency: string
  completed: boolean
  lastCompleted?: string
}

interface Schedule {
  cleanliness: ScheduleTask[]
  laundry: ScheduleTask[]
  dadsSitting: ScheduleTask[]
}

export function HouseholdPage() {
  const [schedule, setSchedule] = useState<Schedule>({
    cleanliness: [],
    laundry: [],
    dadsSitting: [],
  })
  const [openDialog, setOpenDialog] = useState<string | null>(null)
  const { toast } = useToast()

  // Load data on mount
  useEffect(() => {
    setSchedule(
      loadFromStorage("household-schedule", {
        cleanliness: [],
        laundry: [],
        dadsSitting: [],
      }),
    )
  }, [])

  const addTask = (category: keyof Schedule, name: string, frequency: string) => {
    const newTask: ScheduleTask = {
      id: Date.now().toString(),
      name,
      frequency,
      completed: false,
    }
    const updated = {
      ...schedule,
      [category]: [...schedule[category], newTask],
    }
    setSchedule(updated)
    saveToStorage("household-schedule", updated)
    toast({
      title: "Task Added",
      description: `${name} added to schedule`,
    })
  }

  const toggleComplete = (category: keyof Schedule, id: string) => {
    const updated = {
      ...schedule,
      [category]: schedule[category].map((task) =>
        task.id === id
          ? {
              ...task,
              completed: !task.completed,
              lastCompleted: !task.completed ? new Date().toISOString() : task.lastCompleted,
            }
          : task,
      ),
    }
    setSchedule(updated)
    saveToStorage("household-schedule", updated)
  }

  const deleteTask = (category: keyof Schedule, id: string) => {
    const updated = {
      ...schedule,
      [category]: schedule[category].filter((task) => task.id !== id),
    }
    setSchedule(updated)
    saveToStorage("household-schedule", updated)
    toast({
      title: "Task Deleted",
      description: "Task removed from schedule",
    })
  }

  const renderScheduleSection = (
    category: keyof Schedule,
    title: string,
    icon: React.ElementType,
    iconColor: string,
  ) => {
    const tasks = schedule[category]
    const Icon = icon

    return (
      <SectionCard title={title} description="Track completion of scheduled tasks">
        <div className="space-y-3">
          {tasks.length === 0 ? (
            <p className="text-sm text-muted-foreground">No tasks scheduled yet</p>
          ) : (
            tasks.map((task) => (
              <div
                key={task.id}
                className="flex items-center justify-between p-3 bg-muted/50 rounded-lg border border-border/50"
              >
                <div className="flex items-center gap-3 flex-1">
                  <button onClick={() => toggleComplete(category, task.id)} className="flex-shrink-0 transition-colors">
                    {task.completed ? (
                      <CheckCircle2 className="w-5 h-5 text-primary" />
                    ) : (
                      <Circle className="w-5 h-5 text-muted-foreground" />
                    )}
                  </button>
                  <div className="p-2 bg-primary/10 rounded-lg flex-shrink-0">
                    <Icon className={`w-4 h-4 ${iconColor}`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className={`font-medium text-sm ${task.completed ? "line-through text-muted-foreground" : ""}`}>
                      {task.name}
                    </p>
                    <p className="text-xs text-muted-foreground">{task.frequency}</p>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => deleteTask(category, task.id)}
                  className="text-destructive hover:text-destructive hover:bg-destructive/10 flex-shrink-0"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            ))
          )}

          <Dialog open={openDialog === category} onOpenChange={(open) => setOpenDialog(open ? category : null)}>
            <DialogTrigger asChild>
              <Button className="w-full bg-transparent" variant="outline">
                <Plus className="w-4 h-4 mr-2" />
                Add Task
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add {title} Task</DialogTitle>
              </DialogHeader>
              <AddTaskForm
                onSubmit={(name, frequency) => {
                  addTask(category, name, frequency)
                  setOpenDialog(null)
                }}
              />
            </DialogContent>
          </Dialog>
        </div>
      </SectionCard>
    )
  }

  return (
    <div className="min-h-screen">
      <PageHeader icon={Home} title="Household Management" description="Manage cleaning and household schedules" />

      <div className="px-4 sm:px-6 pb-6 space-y-4">
        {renderScheduleSection("cleanliness", "General Cleanliness", Sparkles, "text-primary")}
        {renderScheduleSection("laundry", "Laundry Tasks", ShirtIcon, "text-secondary")}
        {renderScheduleSection("dadsSitting", "Dad's Sitting Area", Armchair, "text-accent")}
      </div>
    </div>
  )
}

function AddTaskForm({ onSubmit }: { onSubmit: (name: string, frequency: string) => void }) {
  const [name, setName] = useState("")
  const [frequency, setFrequency] = useState("")

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (name && frequency) {
      onSubmit(name, frequency)
      setName("")
      setFrequency("")
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="task-name">Task Name</Label>
        <Input
          id="task-name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g., Sweep floors"
          required
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="task-frequency">Frequency</Label>
        <Select value={frequency} onValueChange={setFrequency} required>
          <SelectTrigger id="task-frequency">
            <SelectValue placeholder="Select frequency" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="Daily">Daily</SelectItem>
            <SelectItem value="Every 2 days">Every 2 days</SelectItem>
            <SelectItem value="Twice a week">Twice a week</SelectItem>
            <SelectItem value="Weekly">Weekly</SelectItem>
            <SelectItem value="Bi-weekly">Bi-weekly</SelectItem>
            <SelectItem value="Monthly">Monthly</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <Button type="submit" className="w-full">
        Add Task
      </Button>
    </form>
  )
}
