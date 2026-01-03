import type { ReactNode } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { cn } from "@/lib/utils"

interface SectionCardProps {
  title: string
  description?: string
  children: ReactNode
  className?: string
}

export function SectionCard({ title, description, children, className }: SectionCardProps) {
  return (
    <Card
      className={cn(
        "overflow-hidden transition-all duration-200 hover:shadow-md border-border/50 bg-card/80 backdrop-blur-sm",
        className,
      )}
    >
      <CardHeader className="pb-3">
        <CardTitle className="text-lg font-semibold text-foreground">{title}</CardTitle>
        {description && <CardDescription className="text-sm leading-relaxed">{description}</CardDescription>}
      </CardHeader>
      <CardContent className="pt-0">{children}</CardContent>
    </Card>
  )
}
