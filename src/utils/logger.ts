// Simple logger that strips PII from logs

const PII_PATTERNS = [
  /\b\d{10,15}\b/g, // Phone numbers
  /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/g, // Emails
  /\b[A-Z][a-z]+ [A-Z][a-z]+\b/g, // Names (simple pattern)
];

function redactPII(message: string): string {
  let redacted = message;
  PII_PATTERNS.forEach(pattern => {
    redacted = redacted.replace(pattern, '[REDACTED]');
  });
  return redacted;
}

export const logger = {
  info: (message: string, meta?: any) => {
    const safe = redactPII(message);
    console.log(`[INFO] ${new Date().toISOString()} - ${safe}`, meta || '');
  },
  
  error: (message: string, error?: any) => {
    const safe = redactPII(message);
    console.error(`[ERROR] ${new Date().toISOString()} - ${safe}`, error?.message || '');
  },
  
  warn: (message: string) => {
    const safe = redactPII(message);
    console.warn(`[WARN] ${new Date().toISOString()} - ${safe}`);
  },
  
  debug: (message: string, meta?: any) => {
    if (process.env.NODE_ENV === 'development') {
      console.log(`[DEBUG] ${new Date().toISOString()} - ${message}`, meta || '');
    }
  },
};

export default logger;
