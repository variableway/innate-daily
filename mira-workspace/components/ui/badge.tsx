import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva("inline-flex w-fit items-center justify-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-medium whitespace-nowrap", {
  variants: {
    variant: {
      default: "bg-primary-soft text-accent-foreground",
      secondary: "bg-secondary text-subtle-foreground",
      success: "bg-success-soft text-success",
      warning: "bg-warning-soft text-warning",
      outline: "border bg-card text-muted-foreground",
      violet: "bg-agent-violet-soft text-agent-violet",
    },
  },
  defaultVariants: { variant: "default" },
});

function Badge({ className, variant, ...props }: React.ComponentProps<"span"> & VariantProps<typeof badgeVariants>) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };
