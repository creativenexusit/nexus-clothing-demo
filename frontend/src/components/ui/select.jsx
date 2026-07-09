import * as React from "react"
import { ChevronDown } from "lucide-react"
import { cn } from "@/lib/utils"

const Select = ({ children, onValueChange, defaultValue }) => {
  const [value, setValue] = React.useState(defaultValue)
  return React.cloneElement(children, { value, onValueChange: (val) => {
    setValue(val)
    onValueChange?.(val)
  }})
}

const SelectTrigger = React.forwardRef(({ className, children, ...props }, ref) => (
  <button
    ref={ref}
    className={cn(
      "flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50",
      className
    )}
    {...props}
  >
    {children}
    <ChevronDown className="h-4 w-4 opacity-50" />
  </button>
))
SelectTrigger.displayName = "SelectTrigger"

const SelectValue = React.forwardRef(({ className, placeholder, ...props }, ref) => (
  <span ref={ref} className={cn("pointer-events-none truncate", className)} {...props}>
    {props.children || placeholder}
  </span>
))
SelectValue.displayName = "SelectValue"

const SelectContent = ({ children, className }) => (
  <div className={cn("relative z-50 min-w-[8rem] overflow-hidden rounded-md border bg-popover text-popover-foreground shadow-md animate-in fade-in-80", className)}>
    <div className="p-1">{children}</div>
  </div>
)

const SelectItem = React.forwardRef(({ className, children, value, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      "relative flex w-full cursor-default select-none items-center rounded-sm py-1.5 pl-8 pr-2 text-sm outline-none hover:bg-accent hover:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
      className
    )}
    onClick={() => props.onSelect?.(value)}
    {...props}
  >
    <span className="absolute left-2 flex h-3.5 w-3.5 items-center justify-center">
      {/* Optional: Checkmark if active */}
    </span>
    {children}
  </div>
))
SelectItem.displayName = "SelectItem"

// Final fix for CustomSelect display issue
export const CustomSelect = ({ onValueChange, defaultValue, children, value: controlledValue }) => {
  const [isOpen, setIsOpen] = React.useState(false)
  const [internalValue, setInternalValue] = React.useState(defaultValue)
  
  const value = controlledValue !== undefined ? controlledValue : internalValue

  const handleSelect = (val) => {
    setInternalValue(val)
    onValueChange?.(val)
    setIsOpen(false)
  }

  // Find the label for the selected value
  let displayValue = null
  
  React.Children.forEach(children, child => {
    if (child && child.type === SelectContent) {
      React.Children.forEach(child.props.children, item => {
        if (item && item.props && String(item.props.value) === String(value)) {
          displayValue = item.props.children
        }
      })
    }
  })

  // Security: If displayValue is an object but not a React element ($$typeof), don't render it directly
  if (displayValue && typeof displayValue === 'object' && !displayValue.$$typeof) {
    displayValue = String(displayValue.name || displayValue.label || value)
  }

  return (
    <div className="relative inline-block w-full">
      <div onClick={() => setIsOpen(!isOpen)}>
        {React.Children.map(children, child => {
          if (child && child.type && (child.type.displayName === 'SelectTrigger' || child.type.name === 'SelectTrigger')) {
             return React.cloneElement(child, { 
               children: (
                 <div className="flex items-center justify-between w-full">
                   <div className="truncate text-left">{displayValue || 'Select...'}</div>
                 </div>
               )
             })
          }
          return null
        })}
      </div>
      {isOpen && (
        <>
          <div className="fixed inset-0 z-[90]" onClick={() => setIsOpen(false)} />
          <div className="absolute z-[100] mt-1 w-full bg-white dark:bg-slate-900 border rounded-md shadow-lg p-1 max-h-60 overflow-auto">
            {React.Children.map(children, child => {
              if (child && child.type === SelectContent) {
                return React.Children.map(child.props.children, item => {
                  if (!item) return null;
                  return (
                    <div 
                      className={cn(
                        "px-2 py-1.5 text-sm hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer rounded transition-colors",
                        String(value) === String(item.props.value) && "bg-slate-100 dark:bg-slate-800 font-semibold"
                      )}
                      onClick={() => handleSelect(item.props.value)}
                    >
                      {item.props.children}
                    </div>
                  )
                })
              }
              return null
            })}
          </div>
        </>
      )}
    </div>
  )
}

export { CustomSelect as Select, SelectTrigger, SelectValue, SelectContent, SelectItem }
