import React from 'react'
import { X, Printer } from 'lucide-react'
import { Button } from '@/components/ui/button'

const PRINT_SIZES = [
  { id: '80mm', label: '80mm POS Thermal', desc: 'Standard wide receipt printer' },
  { id: '58mm', label: '58mm POS Thermal', desc: 'Standard narrow receipt printer' },
  { id: 'a4',   label: 'A4 Size (Standard)', desc: 'Full page standard invoice' },
  { id: 'a5',   label: 'A5 Size (Half-page)', desc: 'Compact standard invoice' },
]

export default function PrintSizeSelectorModal({ isOpen, onClose, onConfirm }) {
  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm">
      <div className="bg-card w-full max-w-md rounded-xl shadow-xl border border-border overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-border/50">
          <h3 className="font-semibold text-lg flex items-center gap-2">
            <Printer size={18} /> Select Print Size
          </h3>
          <button 
            onClick={onClose}
            className="p-1 rounded-md text-muted-foreground hover:bg-muted transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Content */}
        <div className="p-4 space-y-3">
          <p className="text-sm text-muted-foreground mb-4">
            Choose the paper size that matches your printer. The invoice will be formatted perfectly for this size.
          </p>
          
          <div className="grid gap-3">
            {PRINT_SIZES.map((size) => (
              <button
                key={size.id}
                onClick={() => onConfirm(size.id)}
                className="flex flex-col items-start p-4 border border-border/50 rounded-lg hover:border-primary/50 hover:bg-primary/5 transition-colors text-left"
              >
                <span className="font-semibold text-foreground">{size.label}</span>
                <span className="text-xs text-muted-foreground mt-1">{size.desc}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-border/50 bg-muted/10 flex justify-end">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
        </div>

      </div>
    </div>
  )
}
