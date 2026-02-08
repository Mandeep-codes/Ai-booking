import axios from 'axios';
import config from '../config/env';
import { logger } from '../utils/logger';

const META_API_VERSION = 'v18.0';
const META_API_BASE = `https://graph.facebook.com/${META_API_VERSION}`;

export class MetaMessagingClient {
  async sendWhatsAppMessage(to: string, message: string): Promise<void> {
    try {
      await axios.post(
        `${META_API_BASE}/${config.meta.phoneNumberId}/messages`,
        {
          messaging_product: 'whatsapp',
          to,
          type: 'text',
          text: { body: message },
        },
        {
          headers: {
            'Authorization': `Bearer ${config.meta.accessToken}`,
            'Content-Type': 'application/json',
          },
        }
      );
      
      logger.debug('WhatsApp message sent');
    } catch (error: any) {
      logger.error('Failed to send WhatsApp message', error.response?.data || error);
      throw error;
    }
  }
  
  async sendInstagramMessage(recipientId: string, message: string): Promise<void> {
    try {
      await axios.post(
        `${META_API_BASE}/me/messages`,
        {
          recipient: { id: recipientId },
          message: { text: message },
        },
        {
          headers: {
            'Authorization': `Bearer ${config.meta.accessToken}`,
            'Content-Type': 'application/json',
          },
        }
      );
      
      logger.debug('Instagram message sent');
    } catch (error: any) {
      logger.error('Failed to send Instagram message', error.response?.data || error);
      throw error;
    }
  }
  
  verifyWebhook(mode: string, token: string, challenge: string): string | null {
    if (mode === 'subscribe' && token === config.meta.verifyToken) {
      logger.info('Webhook verified successfully');
      return challenge;
    }
    logger.warn('Webhook verification failed');
    return null;
  }
}

export const metaClient = new MetaMessagingClient();
