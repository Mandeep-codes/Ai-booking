import { Request, Response } from 'express';
import { BookingEngine } from '../core/booking-engine';
import { conversationStore, BookingState } from '../core/conversation-state';
import { metaClient } from '../integrations/meta-messaging';
import { logger } from '../utils/logger';

export async function handleWhatsAppWebhook(
  req: Request,
  res: Response,
  bookingEngine: BookingEngine
): Promise<void> {
  try {
    const { entry } = req.body;
    
    if (!entry || !Array.isArray(entry)) {
      res.sendStatus(200);
      return;
    }
    
    for (const item of entry) {
      const changes = item.changes || [];
      
      for (const change of changes) {
        const messages = change.value?.messages;
        if (!messages || !Array.isArray(messages)) continue;
        
        for (const message of messages) {
          const from = message.from;
          const text = message.text?.body;
          
          if (!from || !text) continue;
          
          logger.debug('Processing WhatsApp message');
          
          // Get or create conversation state
          let state = conversationStore.get(from);
          
          if (!state) {
            state = {
              sessionId: from,
              stage: 'service',
              channel: 'whatsapp',
              lastUpdated: Date.now(),
            };
          }
          
          // Process the message
          const { reply, newState } = await bookingEngine.processMessage(state, text);
          
          // Update state
          conversationStore.set(from, newState, 1800); // 30 min TTL
          
          // Send reply
          await metaClient.sendWhatsAppMessage(from, reply);
          
          // Clean up if done
          if (newState.stage === 'done') {
            conversationStore.delete(from);
          }
        }
      }
    }
    
    res.sendStatus(200);
    
  } catch (error: any) {
    logger.error('Error in WhatsApp webhook', error);
    res.sendStatus(500);
  }
}

export function handleWhatsAppVerification(req: Request, res: Response): void {
  const mode = req.query['hub.mode'] as string;
  const token = req.query['hub.verify_token'] as string;
  const challenge = req.query['hub.challenge'] as string;
  
  const result = metaClient.verifyWebhook(mode, token, challenge);
  
  if (result) {
    res.status(200).send(result);
  } else {
    res.sendStatus(403);
  }
}
