type LogLevel = "info" | "warn" | "error" | "debug"

interface LogData {
  level: LogLevel
  message: string
  timestamp: string
  data?: any
  userId?: string
  ip?: string
}

export class Logger {
  private static log(level: LogLevel, message: string, data?: any) {
    const logData: LogData = {
      level,
      message,
      timestamp: new Date().toISOString(),
      data,
    }

    // In production, send to logging service (e.g., Sentry, LogRocket)
    if (process.env.NODE_ENV === "production") {
      // TODO: Send to external logging service
      console[level === "error" ? "error" : "log"](JSON.stringify(logData))
    } else {
      console[level === "error" ? "error" : "log"](`[${level.toUpperCase()}]`, message, data || "")
    }
  }

  static info(message: string, data?: any) {
    this.log("info", message, data)
  }

  static warn(message: string, data?: any) {
    this.log("warn", message, data)
  }

  static error(message: string, error?: any) {
    this.log("error", message, error)
  }

  static debug(message: string, data?: any) {
    if (process.env.NODE_ENV !== "production") {
      this.log("debug", message, data)
    }
  }
}
