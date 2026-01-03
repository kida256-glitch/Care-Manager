"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Activity, Pill, Plus, Clock, Calendar, Trash2 } from "lucide-react"
import { PageHeader } from "@/components/page-header"
import { SectionCard } from "@/components/section-card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { saveToStorage, loadFromStorage, formatUgandaTime, formatUgandaDate, getUgandaTime } from "@/lib/storage"
import { useToast } from "@/hooks/use-toast"

interface MedicationReminder {
  id: string
  name: string
  time: string
}

interface MedicationTracking {
  id: string
  name: string
  purchaseDate: string
}

export function HealthPage() {
  const [reminders, setReminders] = useState<MedicationReminder[]>([])
  const [tracking, setTracking] = useState<MedicationTracking[]>([])
  const [reminderOpen, setReminderOpen] = useState(false)
  const [trackingOpen, setTrackingOpen] = useState(false)
  const { toast } = useToast()

  // Load data on mount
  useEffect(() => {
    setReminders(loadFromStorage("medication-reminders", []))
    setTracking(loadFromStorage("medication-tracking", []))
  }, [])

  // Set up reminder notifications
  useEffect(() => {
    const checkReminders = () => {
      const now = getUgandaTime()
      const currentTime = formatUgandaTime(now, false)

      reminders.forEach((reminder) => {
        if (reminder.time === currentTime) {
          toast({
            title: "Medication Reminder",
            description: `Time to take ${reminder.name}`,
          })
        }
      })
    }

    // Check every minute
    const interval = setInterval(checkReminders, 60000)
    return () => clearInterval(interval)
  }, [reminders, toast])

  const addReminder = (name: string, time: string) => {
    const newReminder: MedicationReminder = {
      id: Date.now().toString(),
      name,
      time,
    }
    const updated = [...reminders, newReminder]
    setReminders(updated)
    saveToStorage("medication-reminders", updated)
    toast({
      title: "Reminder Added",
      description: `Daily reminder set for ${name} at ${time}`,
    })
  }

  const deleteReminder = (id: string) => {
    const updated = reminders.filter((r) => r.id !== id)
    setReminders(updated)
    saveToStorage("medication-reminders", updated)
    toast({
      title: "Reminder Deleted",
      description: "Medication reminder has been removed",
    })
  }

  const addTracking = (name: string, purchaseDate: string) => {
    const newTracking: MedicationTracking = {
      id: Date.now().toString(),
      name,
      purchaseDate,
    }
    const updated = [...tracking, newTracking]
    setTracking(updated)
    saveToStorage("medication-tracking", updated)
    toast({
      title: "Medicine Added",
      description: `Now tracking ${name}`,
    })
  }

  const deleteTracking = (id: string) => {
    const updated = tracking.filter((t) => t.id !== id)
    setTracking(updated)
    saveToStorage("medication-tracking", updated)
    toast({
      title: "Tracking Removed",
      description: "Medicine tracking has been removed",
    })
  }

  return (
    <div className="min-h-screen">
      <PageHeader
        icon={Activity}
        title="Health & Medication"
        description="Track your medications and health reminders"
      />

      <div className="px-4 sm:px-6 pb-6 space-y-4">
        {/* Medication Reminders */}
        <SectionCard title="Medication Reminder" description="Set daily reminders for your medicines">
          <div className="space-y-3">
            {reminders.length === 0 ? (
              <p className="text-sm text-muted-foreground">No reminders set yet</p>
            ) : (
              reminders.map((reminder) => (
                <div
                  key={reminder.id}
                  className="flex items-center justify-between p-3 bg-muted/50 rounded-lg border border-border/50"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-primary/10 rounded-lg">
                      <Pill className="w-4 h-4 text-primary" />
                    </div>
                    <div>
                      <p className="font-medium text-sm">{reminder.name}</p>
                      <p className="text-xs text-muted-foreground flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {reminder.time}
                      </p>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => deleteReminder(reminder.id)}
                    className="text-destructive hover:text-destructive hover:bg-destructive/10"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              ))
            )}

            <Dialog open={reminderOpen} onOpenChange={setReminderOpen}>
              <DialogTrigger asChild>
                <Button className="w-full bg-transparent" variant="outline">
                  <Plus className="w-4 h-4 mr-2" />
                  Add Reminder
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Add Medication Reminder</DialogTitle>
                </DialogHeader>
                <AddReminderForm
                  onSubmit={(name, time) => {
                    addReminder(name, time)
                    setReminderOpen(false)
                  }}
                />
              </DialogContent>
            </Dialog>
          </div>
        </SectionCard>

        {/* Medication Tracking */}
        <SectionCard title="Medication Tracking" description="Track medicines day by day">
          <div className="space-y-3">
            {tracking.length === 0 ? (
              <p className="text-sm text-muted-foreground">No medicines being tracked</p>
            ) : (
              tracking.map((med) => {
                const daysSince = Math.floor(
                  (getUgandaTime().getTime() - new Date(med.purchaseDate).getTime()) / (1000 * 60 * 60 * 24),
                )
                return (
                  <div
                    key={med.id}
                    className="flex items-center justify-between p-3 bg-muted/50 rounded-lg border border-border/50"
                  >
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-secondary/10 rounded-lg">
                        <Pill className="w-4 h-4 text-secondary" />
                      </div>
                      <div>
                        <p className="font-medium text-sm">{med.name}</p>
                        <p className="text-xs text-muted-foreground flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          Purchased {formatUgandaDate(new Date(med.purchaseDate))}
                        </p>
                        <Badge variant="secondary" className="mt-1 text-xs">
                          {daysSince} days ago
                        </Badge>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => deleteTracking(med.id)}
                      className="text-destructive hover:text-destructive hover:bg-destructive/10"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                )
              })
            )}

            <Dialog open={trackingOpen} onOpenChange={setTrackingOpen}>
              <DialogTrigger asChild>
                <Button className="w-full bg-transparent" variant="outline">
                  <Plus className="w-4 h-4 mr-2" />
                  Add Medicine
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Add Medicine Tracking</DialogTitle>
                </DialogHeader>
                <AddTrackingForm
                  onSubmit={(name, date) => {
                    addTracking(name, date)
                    setTrackingOpen(false)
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

function AddReminderForm({ onSubmit }: { onSubmit: (name: string, time: string) => void }) {
  const [name, setName] = useState("")
  const [time, setTime] = useState("")

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (name && time) {
      onSubmit(name, time)
      setName("")
      setTime("")
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="med-name">Medicine Name</Label>
        <Input
          id="med-name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g., Aspirin"
          required
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="med-time">Daily Reminder Time</Label>
        <Input id="med-time" type="time" value={time} onChange={(e) => setTime(e.target.value)} required />
      </div>
      <Button type="submit" className="w-full">
        Add Reminder
      </Button>
    </form>
  )
}

function AddTrackingForm({ onSubmit }: { onSubmit: (name: string, date: string) => void }) {
  const [name, setName] = useState("")
  const [date, setDate] = useState(new Date().toISOString().split("T")[0])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (name && date) {
      onSubmit(name, date)
      setName("")
      setDate(new Date().toISOString().split("T")[0])
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="track-name">Medicine Name</Label>
        <Input
          id="track-name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g., Paracetamol"
          required
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="track-date">Purchase Date</Label>
        <Input id="track-date" type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
      </div>
      <Button type="submit" className="w-full">
        Add Medicine
      </Button>
    </form>
  )
}
