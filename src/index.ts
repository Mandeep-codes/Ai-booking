import express, { Request, Response } from 'express';
import config from './config/env';
import { logger } from './utils/logger';
import { BookingEngine } from './core/booking-engine';
import { calendarClient } from './integrations/google-calendar';
import { openaiClient } from './integrations/openai';
import { handlePhoneWebhook } from './webhooks/phone';
import { 
  handleWhatsAppWebhook, 
  handleWhatsAppVerification 
} from './webhooks/whatsapp';
import { 
  handleInstagramWebhook, 
  handleInstagramVerification 
} from './webhooks/instagram';

const app = express();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Initialize booking engine
const bookingEngine = new BookingEngine(calendarClient, openaiClient);

// Health check
app.get('/health', (req: Request, res: Response) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Twilio Voice webhook
app.post('/webhook/phone', async (req: Request, res: Response) => {
  await handlePhoneWebhook(req, res, bookingEngine);
});

// WhatsApp webhook
app.get('/webhook/whatsapp', (req: Request, res: Response) => {
  handleWhatsAppVerification(req, res);
});

app.post('/webhook/whatsapp', async (req: Request, res: Response) => {
  await handleWhatsAppWebhook(req, res, bookingEngine);
});

// Instagram webhook
app.get('/webhook/instagram', (req: Request, res: Response) => {
  handleInstagramVerification(req, res);
});

app.post('/webhook/instagram', async (req: Request, res: Response) => {
  await handleInstagramWebhook(req, res, bookingEngine);
});

// 404 handler
app.use((req: Request, res: Response) => {
  res.status(404).json({ error: 'Not found' });
});

// Error handler
app.use((err: any, req: Request, res: Response, next: any) => {
  logger.error('Unhandled error', err);
  res.status(500).json({ error: 'Internal server error' });
});

// Start server
app.listen(config.port, () => {
  logger.info(`🚀 Server running on port ${config.port}`);
  logger.info(`Environment: ${config.nodeEnv}`);
  logger.info(`Available services: ${Object.keys(config.business.services).join(', ')}`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  logger.info('SIGTERM received, shutting down gracefully');
  process.exit(0);
});

process.on('SIGINT', () => {
  logger.info('SIGINT received, shutting down gracefully');
  process.exit(0);
});
