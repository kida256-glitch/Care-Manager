"use client"

import { useState } from "react"
import { BottomNav } from "@/components/bottom-nav"
import { BackgroundAnimation } from "@/components/background-animation"
import { DateTime } from "@/components/date-time"
import { HealthPage } from "@/components/pages/health-page"
import { NutritionPage } from "@/components/pages/nutrition-page"
import { HouseholdPage } from "@/components/pages/household-page"
import { UtilitiesPage } from "@/components/pages/utilities-page"
import { CommunicationPage } from "@/components/pages/communication-page"
import { WeeklyChecklistPage } from "@/components/pages/weekly-checklist-page"
import { OtherTasksPage } from "@/components/pages/other-tasks-page"

export default function Home() {
  const [activePage, setActivePage] = useState("health")

  const renderPage = () => {
    switch (activePage) {
      case "health":
        return <HealthPage />
      case "nutrition":
        return <NutritionPage />
      case "household":
        return <HouseholdPage />
      case "utilities":
        return <UtilitiesPage />
      case "communication":
        return <CommunicationPage />
      case "checklist":
        return <WeeklyChecklistPage />
      case "other":
        return <OtherTasksPage />
      default:
        return <HealthPage />
    }
  }

  return (
    <div className="relative min-h-screen pb-24 sm:pb-20">
      <BackgroundAnimation />
      <main className="relative z-10">{renderPage()}</main>
      <DateTime />
      <BottomNav activePage={activePage} onPageChange={setActivePage} />
    </div>
  )
}
