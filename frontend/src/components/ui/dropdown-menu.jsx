import * as React from "react"
import { cn } from "@/lib/utils"

const DropdownMenu = ({ children }) => {
  const [open, setOpen] = React.useState(false)
  const containerRef = React.useRef(null)

  React.useEffect(() => {
    const handleClickOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setOpen(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  return (
    <div className="relative inline-block text-left" ref={containerRef}>
      {React.Children.map(children, child => {
        if (child.type === DropdownMenuTrigger) {
          return React.cloneElement(child, { onClick: () => setOpen(!open) })
        }
        if (child.type === DropdownMenuContent) {
          return open ? React.cloneElement(child, { onClose: () => setOpen(false) }) : null
        }
        return child
      })}
    </div>
  )
}

const DropdownMenuTrigger = ({ children, asChild, onClick, className, ...props }) => {
  return (
    <div onClick={onClick} className={cn("cursor-pointer", className)} {...props}>
      {children}
    </div>
  )
}

const DropdownMenuContent = ({ children, align = "end", className, onClose, ...props }) => {
  return (
    <div 
      className={cn(
        "absolute z-50 min-w-[8rem] overflow-hidden rounded-md border bg-popover p-1 text-popover-foreground shadow-md animate-in fade-in-80 zoom-in-95 mt-2",
        align === "end" ? "right-0" : "left-0",
        className
      )}
      onClick={() => onClose()}
      {...props}
    >
      {children}
    </div>
  )
}

const DropdownMenuItem = ({ children, className, ...props }) => {
  return (
    <div
      className={cn(
        "relative flex cursor-default select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none transition-colors hover:bg-accent hover:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
        className
      )}
      {...props}
    >
      {children}
    </div>
  )
}

const DropdownMenuLabel = ({ children, className, ...props }) => {
  return (
    <div className={cn("px-2 py-1.5 text-sm font-semibold", className)} {...props}>
      {children}
    </div>
  )
}

const DropdownMenuSeparator = ({ className, ...props }) => {
  return (
    <div className={cn("-mx-1 my-1 h-px bg-muted", className)} {...props} />
  )
}

export {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
}
