import dotenv from 'dotenv';

dotenv.config();

function required(key: string): string {
  const value = process.env[key];
  if (!value) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
  return value;
}

function optional(key: string, defaultValue: string = ''): string {
  return process.env[key] || defaultValue;
}

export const config = {
  // Server
  port: parseInt(optional('PORT', '3000')),
  nodeEnv: optional('NODE_ENV', 'development'),
  
  // Twilio
  twilio: {
    accountSid: required('TWILIO_ACCOUNT_SID'),
    authToken: required('TWILIO_AUTH_TOKEN'),
    phoneNumber: required('TWILIO_PHONE_NUMBER'),
  },
  
  // Meta
  meta: {
    accessToken: required('META_ACCESS_TOKEN'),
    phoneNumberId: required('META_PHONE_NUMBER_ID'),
    instagramAccountId: required('META_INSTAGRAM_ACCOUNT_ID'),
    verifyToken: required('META_VERIFY_TOKEN'),
  },
  
  // Google Calendar
  google: {
    serviceAccountKey: required('GOOGLE_SERVICE_ACCOUNT_KEY'),
    calendarId: required('GOOGLE_CALENDAR_ID'),
  },
  
  // OpenAI
  openai: {
    apiKey: required('OPENAI_API_KEY'),
  },
  
  // Business
  business: {
    timezone: optional('BUSINESS_TIMEZONE', 'America/New_York'),
    hoursOpen: optional('BUSINESS_HOURS_OPEN', '09:00'),
    hoursClose: optional('BUSINESS_HOURS_CLOSE', '18:00'),
    services: parseServices(optional('SERVICES', 'Haircut:30,Beard Trim:20')),
  },
};

function parseServices(servicesStr: string): Record<string, number> {
  const services: Record<string, number> = {};
  servicesStr.split(',').forEach(item => {
    const [name, duration] = item.split(':');
    if (name && duration) {
      services[name.trim()] = parseInt(duration.trim());
    }
  });
  return services;
}

// Validate production environment
if (config.nodeEnv === 'production') {
  if (!config.twilio.accountSid.startsWith('AC')) {
    throw new Error('Invalid Twilio Account SID');
  }
  if (config.openai.apiKey.length < 20) {
    throw new Error('Invalid OpenAI API key');
  }
}

export default config;
