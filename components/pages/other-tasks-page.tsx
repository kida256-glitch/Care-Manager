"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { MoreHorizontal, Plus, Trash2, Circle, CheckCircle2 } from "lucide-react"
import { PageHeader } from "@/components/page-header"
import { SectionCard } from "@/components/section-card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { saveToStorage, loadFromStorage } from "@/lib/storage"
import { useToast } from "@/hooks/use-toast"

interface OtherTask {
  id: string
  title: string
  description: string
  category: string
  completed: boolean
}

export function OtherTasksPage() {
  const [tasks, setTasks] = useState<OtherTask[]>([])
  const [dialogOpen, setDialogOpen] = useState(false)
  const { toast } = useToast()

  // Load data on mount
  useEffect(() => {
    setTasks(loadFromStorage("other-tasks", []))
  }, [])

  const addTask = (title: string, description: string, category: string) => {
    const newTask: OtherTask = {
      id: Date.now().toString(),
      title,
      description,
      category,
      completed: false,
    }
    const updated = [...tasks, newTask]
    setTasks(updated)
    saveToStorage("other-tasks", updated)
    toast({
      title: "Task Added",
      description: `${title} added to your tasks`,
    })
  }

  const toggleComplete = (id: string) => {
    const updated = tasks.map((task) => (task.id === id ? { ...task, completed: !task.completed } : task))
    setTasks(updated)
    saveToStorage("other-tasks", updated)
  }

  const deleteTask = (id: string) => {
    const updated = tasks.filter((task) => task.id !== id)
    setTasks(updated)
    saveToStorage("other-tasks", updated)
    toast({
      title: "Task Deleted",
      description: "Task removed from your list",
    })
  }

  // Group tasks by category
  const groupedTasks = tasks.reduce(
    (acc, task) => {
      if (!acc[task.category]) acc[task.category] = []
      acc[task.category].push(task)
      return acc
    },
    {} as Record<string, OtherTask[]>,
  )

  const categories = Object.keys(groupedTasks).sort()

  return (
    <div className="min-h-screen">
      <PageHeader icon={MoreHorizontal} title="Other Tasks" description="Additional responsibilities and tasks" />

      <div className="px-4 sm:px-6 pb-6 space-y-4">
        <SectionCard title="All Tasks" description="Organize and track additional responsibilities">
          <div className="space-y-4">
            {tasks.length === 0 ? (
              <p className="text-sm text-muted-foreground">No additional tasks yet</p>
            ) : (
              categories.map((category) => (
                <div key={category} className="space-y-2">
                  <div className="flex items-center gap-2 mb-2">
                    <Badge variant="outline" className="text-xs">
                      {category}
                    </Badge>
                    <span className="text-xs text-muted-foreground">({groupedTasks[category].length} tasks)</span>
                  </div>
                  <div className="space-y-2 ml-2">
                    {groupedTasks[category].map((task) => (
                      <div
                        key={task.id}
                        className="flex items-start justify-between p-3 bg-muted/50 rounded-lg border border-border/50"
                      >
                        <div className="flex items-start gap-3 flex-1">
                          <button
                            onClick={() => toggleComplete(task.id)}
                            className="flex-shrink-0 transition-colors mt-0.5"
                          >
                            {task.completed ? (
                              <CheckCircle2 className="w-5 h-5 text-primary" />
                            ) : (
                              <Circle className="w-5 h-5 text-muted-foreground" />
                            )}
                          </button>
                          <div className="flex-1 min-w-0">
                            <p
                              className={`font-medium text-sm ${
                                task.completed ? "line-through text-muted-foreground" : "text-foreground"
                              }`}
                            >
                              {task.title}
                            </p>
                            {task.description && (
                              <p className="text-xs text-muted-foreground mt-1 leading-relaxed">{task.description}</p>
                            )}
                          </div>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => deleteTask(task.id)}
                          className="text-destructive hover:text-destructive hover:bg-destructive/10 flex-shrink-0"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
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
                  <DialogTitle>Add Other Task</DialogTitle>
                </DialogHeader>
                <AddTaskForm
                  onSubmit={(title, description, category) => {
                    addTask(title, description, category)
                    setDialogOpen(false)
                  }}
                />
              </DialogContent>
            </Dialog>
          </div>
        </SectionCard>

        {/* Info */}
        <div className="p-4 bg-muted/30 rounded-lg border border-border/50">
          <p className="text-sm leading-relaxed text-muted-foreground">
            Use this page to track any additional responsibilities or tasks that don't fit into the other categories.
            Organize them by category for easy management.
          </p>
        </div>
      </div>
    </div>
  )
}

function AddTaskForm({ onSubmit }: { onSubmit: (title: string, description: string, category: string) => void }) {
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [category, setCategory] = useState("")

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (title && category) {
      onSubmit(title, description, category)
      setTitle("")
      setDescription("")
      setCategory("")
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="task-title">Task Title</Label>
        <Input
          id="task-title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g., Schedule appointment"
          required
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="task-description">Description (optional)</Label>
        <Textarea
          id="task-description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Additional details about the task"
          rows={3}
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="task-category">Category</Label>
        <Input
          id="task-category"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          placeholder="e.g., Personal, Financial, Shopping"
          required
        />
      </div>
      <Button type="submit" className="w-full">
        Add Task
      </Button>
    </form>
  )
}
