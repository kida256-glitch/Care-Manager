"use client"

import { Activity, Apple, Home, Wrench, MessageSquare, CheckSquare, MoreHorizontal } from "lucide-react"
import { cn } from "@/lib/utils"

interface BottomNavProps {
  activePage: string
  onPageChange: (page: string) => void
}

const navItems = [
  { id: "health", icon: Activity, label: "Health" },
  { id: "nutrition", icon: Apple, label: "Nutrition" },
  { id: "household", icon: Home, label: "Home" },
  { id: "utilities", icon: Wrench, label: "Utilities" },
  { id: "communication", icon: MessageSquare, label: "Reports" },
  { id: "checklist", icon: CheckSquare, label: "Checklist" },
  { id: "other", icon: MoreHorizontal, label: "More" },
]

export function BottomNav({ activePage, onPageChange }: BottomNavProps) {
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-card/95 backdrop-blur-lg border-t border-border shadow-lg">
      <div className="flex items-center justify-around px-1 sm:px-2 py-1.5 sm:py-2 max-w-screen-xl mx-auto">
        {navItems.map((item) => {
          const Icon = item.icon
          const isActive = activePage === item.id

          return (
            <button
              key={item.id}
              onClick={() => onPageChange(item.id)}
              className={cn(
                "flex flex-col items-center gap-0.5 sm:gap-1 px-2 sm:px-3 py-1.5 sm:py-2 rounded-lg transition-all duration-200",
                isActive
                  ? "text-primary bg-primary/10 shadow-sm"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted/50",
              )}
            >
              <Icon
                className={cn(
                  "w-4 h-4 sm:w-5 sm:h-5 transition-all duration-200",
                  isActive && "drop-shadow-[0_0_8px_rgba(66,99,235,0.5)]",
                )}
              />
              <span className="text-[10px] sm:text-xs font-medium text-center">{item.label}</span>
            </button>
          )
        })}
      </div>
    </nav>
  )
}
