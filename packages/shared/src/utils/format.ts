/**
 * Formatting helper utilities
 */

/**
 * Format a Date or date-string to YYYY-MM-DD
 */
export const formatDate = (value: Date | string | undefined | null): string => {
  if (!value) return '';
  const date = typeof value === 'string' ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return '';
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

/**
 * Format a Date or date-string to YYYY-MM-DD HH:mm
 */
export const formatDateTime = (value: Date | string | undefined | null): string => {
  if (!value) return '';
  const date = typeof value === 'string' ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return '';
  const ymd = formatDate(date);
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${ymd} ${hours}:${minutes}`;
};

/**
 * Combine first and last name into a full name, trimmed
 */
export const formatFullName = (firstName?: string | null, lastName?: string | null): string => {
  const parts = [firstName?.trim(), lastName?.trim()].filter(Boolean) as string[];
  return parts.join(' ');
};

/**
 * Convert status code to human friendly label
 */
export const formatUserStatus = (status?: 'active' | 'inactive' | 'suspended' | null): string => {
  switch (status) {
    case 'active':
      return 'Active';
    case 'inactive':
      return 'Inactive';
    case 'suspended':
      return 'Suspended';
    default:
      return '';
  }
};

/**
 * Truncate text to maxLength and append ellipsis if needed
 */
export const truncateText = (text: string | undefined | null, maxLength = 100): string => {
  if (!text) return '';
  const trimmed = text.trim();
  if (trimmed.length <= maxLength) return trimmed;
  return `${trimmed.slice(0, Math.max(0, maxLength - 1))}…`;
};

/**
 * Basic international phone formatting: keep digits, preserve leading +, group for readability
 */
export const formatPhoneNumber = (phone: string | undefined | null): string => {
  if (!phone) return '';
  const hasPlus = phone.trim().startsWith('+');
  const digits = phone.replace(/\D/g, '');
  const groups: string[] = [];
  for (let i = 0; i < digits.length; i += 3) {
    groups.push(digits.slice(i, i + 3));
  }
  return `${hasPlus ? '+' : ''}${groups.join(' ')}`.trim();
};

/**
 * Convert a string to Title Case
 */
export const toTitleCase = (value: string | undefined | null): string => {
  if (!value) return '';
  return value
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
};


