"use client"

import { useState, useEffect } from "react"
import { getUgandaTime, formatUgandaDate, formatUgandaTime } from "@/lib/storage"

export function DateTime() {
  const [date, setDate] = useState<string>("")
  const [time, setTime] = useState<string>("")
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    // Set initial values
    const now = getUgandaTime()
    setDate(formatUgandaDate(now))
    setTime(formatUgandaTime(now, false))

    // Update every second
    const interval = setInterval(() => {
      const now = getUgandaTime()
      setTime(formatUgandaTime(now, false))
    }, 1000)

    return () => clearInterval(interval)
  }, [])

  if (!mounted) return null

  return (
    <div className="fixed bottom-20 sm:bottom-24 left-4 sm:left-6 z-40 pointer-events-none">
      {/* Animated background glow */}
      <div className="absolute inset-0 rounded-lg blur-xl opacity-0 animate-pulse" style={{
        background: "linear-gradient(135deg, rgba(66, 99, 235, 0.3), rgba(139, 92, 246, 0.3))",
        animation: "pulse-glow 3s ease-in-out infinite"
      }} />

      {/* Main content */}
      <div className="relative bg-gradient-to-br from-primary/10 to-accent/10 backdrop-blur-sm border border-primary/30 rounded-lg p-3 sm:p-4 shadow-lg hover:shadow-xl transition-shadow duration-300 animate-fade-in-up">
        {/* Date */}
        <p className="text-xs sm:text-sm font-semibold text-foreground opacity-90">
          {date}
        </p>
        
        {/* Time with pulse effect */}
        <p className="text-base sm:text-lg font-bold text-primary mt-1 animate-pulse-text">
          {time}
        </p>

        {/* Decorative accent line */}
        <div className="absolute bottom-0 left-0 h-0.5 bg-gradient-to-r from-primary via-accent to-transparent rounded-b-lg animate-slide-right" />
      </div>
    </div>
  )
}
