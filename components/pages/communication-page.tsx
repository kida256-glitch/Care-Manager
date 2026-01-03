"use client"

import { useState, useEffect } from "react"
import { MessageSquare, Calendar, CheckCircle, AlertCircle, Bell } from "lucide-react"
import { PageHeader } from "@/components/page-header"
import { SectionCard } from "@/components/section-card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { saveToStorage, loadFromStorage, getUgandaTime, formatUgandaDate } from "@/lib/storage"
import { useToast } from "@/hooks/use-toast"

interface CheckIn {
  date: string
  completed: boolean
}

interface Report {
  date: string
  completed: boolean
  weekNumber: number
}

interface CommunicationData {
  dailyCheckIns: CheckIn[]
  weeklyReports: Report[]
  lastDailyReminder: string
  lastWeeklyReminder: string
}

export function CommunicationPage() {
  const [data, setData] = useState<CommunicationData>({
    dailyCheckIns: [],
    weeklyReports: [],
    lastDailyReminder: "",
    lastWeeklyReminder: "",
  })
  const { toast } = useToast()

  // Load data on mount
  useEffect(() => {
    setData(
      loadFromStorage("communication-data", {
        dailyCheckIns: [],
        weeklyReports: [],
        lastDailyReminder: "",
        lastWeeklyReminder: "",
      }),
    )
  }, [])

  // Daily check-in reminder
  useEffect(() => {
    const now = getUgandaTime()
    const today = now.toISOString().split("T")[0]

    if (data.lastDailyReminder !== today) {
      // Check if already checked in today
      const todayCheckIn = data.dailyCheckIns.find((c) => c.date === today)
      if (!todayCheckIn?.completed) {
        toast({
          title: "Daily Check-In Reminder",
          description: "Don't forget to submit your daily WhatsApp check-in",
        })
      }
      const updated = { ...data, lastDailyReminder: today }
      setData(updated)
      saveToStorage("communication-data", updated)
    }
  }, [data, toast])

  // Weekly report reminder
  useEffect(() => {
    const now = getUgandaTime()
    const currentWeek = getWeekNumber(now)
    const weekKey = `${now.getFullYear()}-W${currentWeek}`

    if (data.lastWeeklyReminder !== weekKey) {
      // Check if report submitted this week
      const thisWeekReport = data.weeklyReports.find((r) => r.weekNumber === currentWeek)
      if (!thisWeekReport?.completed) {
        toast({
          title: "Weekly Report Reminder",
          description: "Time to submit your Family Care Report",
        })
      }
      const updated = { ...data, lastWeeklyReminder: weekKey }
      setData(updated)
      saveToStorage("communication-data", updated)
    }
  }, [data, toast])

  const markDailyCheckIn = () => {
    const today = getUgandaTime().toISOString().split("T")[0]
    const existingIndex = data.dailyCheckIns.findIndex((c) => c.date === today)

    let updatedCheckIns
    if (existingIndex >= 0) {
      updatedCheckIns = data.dailyCheckIns.map((c, idx) => (idx === existingIndex ? { ...c, completed: true } : c))
    } else {
      updatedCheckIns = [...data.dailyCheckIns, { date: today, completed: true }]
    }

    const updated = { ...data, dailyCheckIns: updatedCheckIns }
    setData(updated)
    saveToStorage("communication-data", updated)
    toast({
      title: "Check-In Recorded",
      description: "Daily check-in marked as complete",
    })
  }

  const markWeeklyReport = () => {
    const now = getUgandaTime()
    const weekNumber = getWeekNumber(now)
    const today = now.toISOString().split("T")[0]
    const existingIndex = data.weeklyReports.findIndex((r) => r.weekNumber === weekNumber)

    let updatedReports
    if (existingIndex >= 0) {
      updatedReports = data.weeklyReports.map((r, idx) =>
        idx === existingIndex ? { ...r, completed: true, date: today } : r,
      )
    } else {
      updatedReports = [...data.weeklyReports, { date: today, completed: true, weekNumber }]
    }

    const updated = { ...data, weeklyReports: updatedReports }
    setData(updated)
    saveToStorage("communication-data", updated)
    toast({
      title: "Report Recorded",
      description: "Weekly report marked as complete",
    })
  }

  // Get today's check-in status
  const today = getUgandaTime().toISOString().split("T")[0]
  const todayCheckIn = data.dailyCheckIns.find((c) => c.date === today)
  const checkedInToday = todayCheckIn?.completed || false

  // Get this week's report status
  const currentWeek = getWeekNumber(getUgandaTime())
  const thisWeekReport = data.weeklyReports.find((r) => r.weekNumber === currentWeek)
  const reportedThisWeek = thisWeekReport?.completed || false

  // Get recent check-ins (last 7 days)
  const recentCheckIns = data.dailyCheckIns.slice().reverse().slice(0, 7)

  // Get recent reports (last 4 weeks)
  const recentReports = data.weeklyReports.slice().reverse().slice(0, 4)

  return (
    <div className="min-h-screen">
      <PageHeader
        icon={MessageSquare}
        title="Communication & Reporting"
        description="Daily check-ins and weekly reports"
      />

      <div className="px-4 sm:px-6 pb-6 space-y-4">
        {/* Daily Check-In */}
        <SectionCard title="Daily Check-In" description="Submit your daily WhatsApp check-in">
          <div className="space-y-3">
            <div className="flex items-center gap-2 p-2 bg-primary/10 rounded-lg text-sm">
              <Bell className="w-4 h-4 text-primary" />
              <span className="text-primary">Daily reminder active</span>
            </div>

            <div className="p-4 bg-muted/50 rounded-lg border border-border/50">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <p className="font-semibold">Today's Check-In</p>
                  <p className="text-sm text-muted-foreground">{formatUgandaDate(getUgandaTime())}</p>
                </div>
                <Badge variant={checkedInToday ? "default" : "outline"} className="text-xs">
                  {checkedInToday ? (
                    <span className="flex items-center gap-1">
                      <CheckCircle className="w-3 h-3" /> Complete
                    </span>
                  ) : (
                    <span className="flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" /> Pending
                    </span>
                  )}
                </Badge>
              </div>

              {!checkedInToday && (
                <Button onClick={markDailyCheckIn} className="w-full">
                  <CheckCircle className="w-4 h-4 mr-2" />
                  Mark as Submitted
                </Button>
              )}

              {checkedInToday && (
                <div className="text-center py-2 text-sm text-primary">
                  <CheckCircle className="w-8 h-8 mx-auto mb-2" />
                  Check-in complete for today!
                </div>
              )}
            </div>

            {/* Recent Check-Ins */}
            {recentCheckIns.length > 0 && (
              <div>
                <h4 className="text-sm font-semibold mb-2 text-muted-foreground">Recent Check-Ins</h4>
                <div className="space-y-1">
                  {recentCheckIns.map((checkIn) => (
                    <div
                      key={checkIn.date}
                      className="flex items-center justify-between p-2 bg-muted/30 rounded text-sm"
                    >
                      <span>{formatUgandaDate(new Date(checkIn.date))}</span>
                      {checkIn.completed ? (
                        <CheckCircle className="w-4 h-4 text-primary" />
                      ) : (
                        <AlertCircle className="w-4 h-4 text-muted-foreground" />
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </SectionCard>

        {/* Weekly Family Care Report */}
        <SectionCard
          title="Weekly Family Care Report"
          description="Submit your weekly report"
          className="border-accent/30"
        >
          <div className="space-y-3">
            <div className="flex items-center gap-2 p-2 bg-accent/10 rounded-lg text-sm">
              <Bell className="w-4 h-4 text-accent" />
              <span className="text-accent-foreground">Weekly reminder active</span>
            </div>

            <div className="p-4 bg-muted/50 rounded-lg border border-border/50">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <p className="font-semibold">This Week's Report</p>
                  <p className="text-sm text-muted-foreground">Week {currentWeek}</p>
                </div>
                <Badge variant={reportedThisWeek ? "default" : "outline"} className="text-xs">
                  {reportedThisWeek ? (
                    <span className="flex items-center gap-1">
                      <CheckCircle className="w-3 h-3" /> Complete
                    </span>
                  ) : (
                    <span className="flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" /> Pending
                    </span>
                  )}
                </Badge>
              </div>

              {!reportedThisWeek && (
                <Button onClick={markWeeklyReport} className="w-full" variant="secondary">
                  <CheckCircle className="w-4 h-4 mr-2" />
                  Mark as Submitted
                </Button>
              )}

              {reportedThisWeek && (
                <div className="text-center py-2 text-sm text-secondary">
                  <CheckCircle className="w-8 h-8 mx-auto mb-2" />
                  Report complete for this week!
                </div>
              )}
            </div>

            {/* Recent Reports */}
            {recentReports.length > 0 && (
              <div>
                <h4 className="text-sm font-semibold mb-2 text-muted-foreground">Recent Reports</h4>
                <div className="space-y-1">
                  {recentReports.map((report) => (
                    <div
                      key={report.weekNumber}
                      className="flex items-center justify-between p-2 bg-muted/30 rounded text-sm"
                    >
                      <div>
                        <span className="font-medium">Week {report.weekNumber}</span>
                        <span className="text-xs text-muted-foreground ml-2">
                          {formatUgandaDate(new Date(report.date))}
                        </span>
                      </div>
                      {report.completed ? (
                        <CheckCircle className="w-4 h-4 text-secondary" />
                      ) : (
                        <AlertCircle className="w-4 h-4 text-muted-foreground" />
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </SectionCard>

        {/* Submission Info */}
        <div className="p-4 bg-primary/5 rounded-lg border border-primary/20">
          <div className="flex gap-3">
            <Calendar className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
            <div className="text-sm leading-relaxed">
              <p className="font-semibold mb-1 text-foreground">Reminder Schedule</p>
              <p className="text-muted-foreground">
                You'll receive daily reminders for WhatsApp check-ins and weekly reminders for Family Care Reports. Mark
                them as complete here once submitted.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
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
