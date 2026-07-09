import { createContext, useContext, useEffect, useState } from "react"
import { useGetSettingsQuery } from "@/features/settings/settingsApi"

const ThemeProviderContext = createContext()

export function ThemeProvider({ children, defaultTheme = "system", storageKey = "vite-ui-theme" }) {
  const { data: settingsData } = useGetSettingsQuery(undefined, {
    // optional: avoid refetching on every mount if not needed, or just let RTK Query handle it
  })
  
  const globalDefaultTheme = settingsData?.data?.settings?.company?.defaultTheme || defaultTheme

  const [theme, setTheme] = useState(
    () => (localStorage.getItem(storageKey)) || globalDefaultTheme
  )

  // Whenever global setting changes, if user hasn't explicitly set a local override (or if we want admin to force it):
  // Let's just use it as the fallback if no local storage is set.
  // Wait, if admin changes it from 'light' to 'dark', we want all users to see 'dark'.
  // We can update the state if the global theme changes and local storage isn't set, 
  // OR we can make global theme the source of truth if the user selects "Reset".
  useEffect(() => {
    if (!localStorage.getItem(storageKey) && globalDefaultTheme) {
      setTheme(globalDefaultTheme)
    }
  }, [globalDefaultTheme, storageKey])

  useEffect(() => {
    const root = window.document.documentElement

    root.classList.remove("light", "dark")

    if (theme === "system") {
      const systemTheme = window.matchMedia("(prefers-color-scheme: dark)")
        .matches
        ? "dark"
        : "light"

      root.classList.add(systemTheme)
      return
    }

    root.classList.add(theme)
  }, [theme])

  const value = {
    theme,
    setTheme: (theme) => {
      localStorage.setItem(storageKey, theme)
      setTheme(theme)
    },
    resetTheme: () => {
      localStorage.removeItem(storageKey)
      setTheme(globalDefaultTheme)
    }
  }

  const themeColors = settingsData?.data?.settings?.company?.themeColors

  return (
    <ThemeProviderContext.Provider {...value} value={value}>
      {themeColors && (
        <style>{`
          :root {
            --primary: ${themeColors.light.primary};
            --background: ${themeColors.light.background};
            --foreground: ${themeColors.light.foreground};
            --muted-foreground: ${themeColors.light.mutedForeground};
            --card: ${themeColors.light.card};
            --ring: ${themeColors.light.primary};
          }
          .dark {
            --primary: ${themeColors.dark.primary};
            --background: ${themeColors.dark.background};
            --foreground: ${themeColors.dark.foreground};
            --muted-foreground: ${themeColors.dark.mutedForeground};
            --card: ${themeColors.dark.card};
            --ring: ${themeColors.dark.primary};
          }
        `}</style>
      )}
      {children}
    </ThemeProviderContext.Provider>
  )
}

export const useTheme = () => {
  const context = useContext(ThemeProviderContext)
  if (context === undefined)
    throw new Error("useTheme must be used within a ThemeProvider")
  return context
}
