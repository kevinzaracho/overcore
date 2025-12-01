/**
 * Date formatting utilities
 */

/**
 * Format a date as a relative time string (e.g., "2h ago", "3d ago")
 * 
 * @example
 * formatRelativeDate("2024-12-01T10:00:00Z")
 * // Returns "2h ago" if it's 12:00
 */
export function formatRelativeDate(dateString: string | Date): string {
  const date = typeof dateString === "string" ? new Date(dateString) : dateString;
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  
  // Handle future dates
  if (diffMs < 0) {
    return "Just now";
  }

  const diffSeconds = Math.floor(diffMs / 1000);
  const diffMins = Math.floor(diffMs / (1000 * 60));
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  const diffWeeks = Math.floor(diffDays / 7);
  const diffMonths = Math.floor(diffDays / 30);
  const diffYears = Math.floor(diffDays / 365);

  if (diffSeconds < 60) return "Just now";
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  if (diffWeeks < 4) return `${diffWeeks}w ago`;
  if (diffMonths < 12) return `${diffMonths}mo ago`;
  if (diffYears === 1) return "1y ago";
  if (diffYears > 1) return `${diffYears}y ago`;

  return date.toLocaleDateString();
}

/**
 * Format a date as a localized date string
 * 
 * @example
 * formatDate("2024-12-01T10:00:00Z")
 * // Returns "12/1/2024" or equivalent based on locale
 */
export function formatDate(
  dateString: string | Date,
  options?: Intl.DateTimeFormatOptions
): string {
  const date = typeof dateString === "string" ? new Date(dateString) : dateString;
  return date.toLocaleDateString(undefined, options);
}

/**
 * Format a date as a localized date and time string
 * 
 * @example
 * formatDateTime("2024-12-01T10:00:00Z")
 * // Returns "12/1/2024, 10:00 AM" or equivalent based on locale
 */
export function formatDateTime(
  dateString: string | Date,
  options?: Intl.DateTimeFormatOptions
): string {
  const date = typeof dateString === "string" ? new Date(dateString) : dateString;
  return date.toLocaleString(undefined, options);
}

/**
 * Format a date as ISO string (YYYY-MM-DD)
 */
export function formatISODate(dateString: string | Date): string {
  const date = typeof dateString === "string" ? new Date(dateString) : dateString;
  return date.toISOString().split("T")[0]!;
}

/**
 * Check if a date is today
 */
export function isToday(dateString: string | Date): boolean {
  const date = typeof dateString === "string" ? new Date(dateString) : dateString;
  const today = new Date();
  return (
    date.getDate() === today.getDate() &&
    date.getMonth() === today.getMonth() &&
    date.getFullYear() === today.getFullYear()
  );
}

/**
 * Check if a date is yesterday
 */
export function isYesterday(dateString: string | Date): boolean {
  const date = typeof dateString === "string" ? new Date(dateString) : dateString;
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  return (
    date.getDate() === yesterday.getDate() &&
    date.getMonth() === yesterday.getMonth() &&
    date.getFullYear() === yesterday.getFullYear()
  );
}
