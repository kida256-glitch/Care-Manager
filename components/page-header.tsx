import type { LucideIcon } from "lucide-react"
import { cn } from "@/lib/utils"

interface PageHeaderProps {
  icon: LucideIcon
  title: string
  description?: string
  className?: string
}

export function PageHeader({ icon: Icon, title, description, className }: PageHeaderProps) {
  return (
    <div className={cn("px-4 sm:px-6 pt-4 sm:pt-6 pb-3 sm:pb-4", className)}>
      <div className="flex items-center gap-2 sm:gap-3 mb-2">
        <div className="p-2 sm:p-2.5 bg-primary/10 rounded-lg sm:rounded-xl shadow-sm flex-shrink-0">
          <Icon className="w-5 h-5 sm:w-6 sm:h-6 text-primary drop-shadow-[0_0_6px_rgba(66,99,235,0.4)]" />
        </div>
        <h1 className="text-xl sm:text-2xl font-bold text-foreground text-balance">{title}</h1>
      </div>
      {description && <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed ml-9 sm:ml-[52px]">{description}</p>}
    </div>
  )
}
