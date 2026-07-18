import * as React from "react"
import { cn } from "@/lib/utils"
import { X } from "lucide-react"
import { Button } from "./Button"

export function Modal({ 
  isOpen, 
  onClose, 
  title, 
  children 
}: { 
  isOpen: boolean; 
  onClose: () => void; 
  title: string; 
  children: React.ReactNode 
}) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
      <div className="bg-white dark:bg-slate-900 rounded-lg shadow-xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        <div className="flex justify-between items-center p-4 border-b border-slate-200 dark:border-slate-800">
          <h2 className="text-lg font-semibold">{title}</h2>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="h-4 w-4" />
          </Button>
        </div>
        <div className="p-4">
          {children}
        </div>
      </div>
    </div>
  )
}

export function Badge({ 
  children, 
  className,
  variant = "default" 
}: { 
  children: React.ReactNode; 
  className?: string;
  variant?: "default" | "success" | "warning" | "destructive" | "secondary"
}) {
  return (
    <span className={cn(
      "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
      {
        "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200": variant === "default",
        "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200": variant === "success",
        "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200": variant === "warning",
        "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200": variant === "destructive",
        "bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-200": variant === "secondary",
      },
      className
    )}>
      {children}
    </span>
  )
}
