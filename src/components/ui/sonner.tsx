"use client"

import { useTheme } from "next-themes"
import { Toaster as Sonner, ToasterProps } from "sonner"

const Toaster = ({ ...props }: ToasterProps) => {
  const { theme = "system" } = useTheme()

  return (
    <Sonner
      theme={theme as ToasterProps["theme"]}
      className="toaster group"
      toastOptions={{
        classNames: {
          toast: "rounded-xl border border-border/40 backdrop-blur-xl bg-popover/80 text-popover-foreground shadow-lg",
          success:
            "!border-emerald-500/30 !bg-emerald-950/80 !text-emerald-100 backdrop-blur-xl",
          error:
            "!border-rose-500/30 !bg-rose-950/80 !text-rose-100 backdrop-blur-xl",
          info:
            "!border-sky-500/30 !bg-sky-950/80 !text-sky-100 backdrop-blur-xl",
        },
      }}
      style={
        {
          "--normal-bg": "var(--popover)",
          "--normal-text": "var(--popover-foreground)",
          "--normal-border": "var(--border)",
        } as React.CSSProperties
      }
      {...props}
    />
  )
}

export { Toaster }
