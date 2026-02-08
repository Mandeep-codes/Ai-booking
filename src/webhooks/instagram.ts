import { Request, Response } from 'express';
import { BookingEngine } from '../core/booking-engine';
import { conversationStore, BookingState } from '../core/conversation-state';
import { metaClient } from '../integrations/meta-messaging';
import { logger } from '../utils/logger';

export async function handleInstagramWebhook(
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
      const messaging = item.messaging || [];
      
      for (const event of messaging) {
        const senderId = event.sender?.id;
        const messageText = event.message?.text;
        
        if (!senderId || !messageText) continue;
        
        logger.debug('Processing Instagram message');
        
        // Get or create conversation state
        let state = conversationStore.get(senderId);
        
        if (!state) {
          state = {
            sessionId: senderId,
            stage: 'service',
            channel: 'instagram',
            lastUpdated: Date.now(),
          };
        }
        
        // Process the message
        const { reply, newState } = await bookingEngine.processMessage(state, messageText);
        
        // Update state
        conversationStore.set(senderId, newState, 1800); // 30 min TTL
        
        // Send reply
        await metaClient.sendInstagramMessage(senderId, reply);
        
        // Clean up if done
        if (newState.stage === 'done') {
          conversationStore.delete(senderId);
        }
      }
    }
    
    res.sendStatus(200);
    
  } catch (error: any) {
    logger.error('Error in Instagram webhook', error);
    res.sendStatus(500);
  }
}

export function handleInstagramVerification(req: Request, res: Response): void {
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
