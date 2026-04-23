import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

const badgeVariants = cva(
  "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
  {
    variants: {
      variant: {
        default: "border-transparent bg-primary text-primary-foreground hover:bg-primary/80",
        secondary: "border-transparent bg-secondary text-secondary-foreground hover:bg-secondary/80",
        destructive: "border-transparent bg-destructive text-destructive-foreground hover:bg-destructive/80",
        outline: "text-foreground",
        tension: "border-transparent bg-[hsl(var(--color-tension-bg))] text-[hsl(var(--color-tension-text))]",
        hypothese: "border-transparent bg-[hsl(var(--color-hypothese-bg))] text-[hsl(var(--color-hypothese-text))]",
        decision: "border-transparent bg-[hsl(var(--color-decision-bg))] text-[hsl(var(--color-decision-text))]",
        experimentation: "border-transparent bg-[hsl(var(--color-experimentation-bg))] text-[hsl(var(--color-experimentation-text))]",
        apprentissage: "border-transparent bg-[hsl(var(--color-apprentissage-bg))] text-[hsl(var(--color-apprentissage-text))]",
        emergent: "border-transparent bg-[hsl(var(--color-emergent-bg))] text-[hsl(var(--color-emergent-text))]",
        stabilise: "border-transparent bg-[hsl(var(--color-apprentissage-bg))] text-[hsl(var(--color-apprentissage-text))]",
        remis_en_question: "border-transparent bg-[hsl(var(--color-remis-bg))] text-[hsl(var(--color-remis-text))]",
      },
    },
    defaultVariants: { variant: "default" },
  }
)

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement>, VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />
}

export { Badge, badgeVariants }
