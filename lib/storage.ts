// Storage utility for persisting data to localStorage with Uganda timezone support

export const UGANDA_TIMEZONE = "Africa/Kampala" // EAT - UTC+3

export function getUgandaTime(): Date {
  return new Date(new Date().toLocaleString("en-US", { timeZone: UGANDA_TIMEZONE }))
}

export function saveToStorage<T>(key: string, data: T): void {
  if (typeof window !== "undefined") {
    localStorage.setItem(key, JSON.stringify(data))
  }
}

export function loadFromStorage<T>(key: string, defaultValue: T): T {
  if (typeof window !== "undefined") {
    const stored = localStorage.getItem(key)
    if (stored) {
      try {
        return JSON.parse(stored) as T
      } catch {
        return defaultValue
      }
    }
  }
  return defaultValue
}

export function removeFromStorage(key: string): void {
  if (typeof window !== "undefined") {
    localStorage.removeItem(key)
  }
}

export function formatUgandaTime(date: Date, includeSeconds = false): string {
  return date.toLocaleTimeString("en-US", {
    timeZone: UGANDA_TIMEZONE,
    hour: "2-digit",
    minute: "2-digit",
    ...(includeSeconds && { second: "2-digit" }),
    hour12: true,
  })
}

export function formatUgandaDate(date: Date): string {
  return date.toLocaleDateString("en-US", {
    timeZone: UGANDA_TIMEZONE,
    year: "numeric",
    month: "long",
    day: "numeric",
  })
}
