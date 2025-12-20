/**
 * Logger - Configurable logging utility for the server
 * 
 * In development mode, all logs are shown.
 * In production mode, only warn and error logs are shown.
 * 
 * @example
 * import { logger } from "./lib/logger";
 * 
 * logger.info("[bootstrap] Starting server...");
 * logger.warn("[cors] Rejected origin", origin);
 * logger.error("[request] Handler error:", error);
 */

const isDev = process.env.NODE_ENV !== "production";

export type LogLevel = "debug" | "info" | "warn" | "error";

interface LoggerOptions {
  /** Prefix to add to all log messages */
  prefix?: string;
  /** Minimum log level to display */
  minLevel?: LogLevel;
}

const LOG_LEVELS: Record<LogLevel, number> = {
  debug: 0,
  info: 1,
  warn: 2,
  error: 3,
};

function createLogger(options: LoggerOptions = {}) {
  const { prefix = "", minLevel = isDev ? "debug" : "warn" } = options;
  const minLevelNum = LOG_LEVELS[minLevel];

  const formatArgs = (args: unknown[]): unknown[] => {
    if (prefix && typeof args[0] === "string") {
      return [`${prefix}${args[0]}`, ...args.slice(1)];
    }
    return prefix ? [prefix, ...args] : args;
  };

  return {
    /**
     * Debug level log (only in development)
     */
    debug: (...args: unknown[]) => {
      if (LOG_LEVELS.debug >= minLevelNum) {
        console.debug(...formatArgs(args));
      }
    },

    /**
     * Info level log (only in development by default)
     */
    info: (...args: unknown[]) => {
      if (LOG_LEVELS.info >= minLevelNum) {
        console.info(...formatArgs(args));
      }
    },

    /**
     * Warning level log (always shown)
     */
    warn: (...args: unknown[]) => {
      if (LOG_LEVELS.warn >= minLevelNum) {
        console.warn(...formatArgs(args));
      }
    },

    /**
     * Error level log (always shown)
     */
    error: (...args: unknown[]) => {
      if (LOG_LEVELS.error >= minLevelNum) {
        console.error(...formatArgs(args));
      }
    },

    /**
     * Create a child logger with a prefix
     */
    child: (childPrefix: string) => {
      return createLogger({
        ...options,
        prefix: prefix ? `${prefix}${childPrefix}` : childPrefix,
      });
    },
  };
}

/**
 * Default logger instance
 */
export const logger = createLogger();

/**
 * Create a new logger with custom options
 */
export { createLogger };
