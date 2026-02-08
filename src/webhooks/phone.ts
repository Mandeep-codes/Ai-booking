import { Request, Response } from 'express';
import twilio from 'twilio';
import { BookingEngine } from '../core/booking-engine';
import { conversationStore, BookingState } from '../core/conversation-state';
import { logger } from '../utils/logger';

const VoiceResponse = twilio.twiml.VoiceResponse;

export async function handlePhoneWebhook(
  req: Request,
  res: Response,
  bookingEngine: BookingEngine
): Promise<void> {
  try {
    const { CallSid, SpeechResult, Confidence } = req.body;
    
    logger.debug('Incoming phone call', { CallSid });
    
    // Get or create conversation state
    let state = conversationStore.get(CallSid);
    
    if (!state) {
      state = {
        sessionId: CallSid,
        stage: 'service',
        channel: 'phone',
        lastUpdated: Date.now(),
      };
    }
    
    const twiml = new VoiceResponse();
    
    // Process speech if available and confident
    if (SpeechResult && parseFloat(Confidence) > 0.6) {
      const { reply, newState } = await bookingEngine.processMessage(
        state,
        SpeechResult
      );
      
      conversationStore.set(CallSid, newState, 900); // 15 min TTL
      
      // Say the response
      twiml.say({ voice: 'Polly.Joanna' }, reply);
      
      // Continue conversation or end call
      if (newState.stage !== 'done') {
        twiml.gather({
          input: ['speech'],
          timeout: 5,
          speechTimeout: 'auto',
          action: '/webhook/phone',
          method: 'POST',
        });
      } else {
        twiml.say({ voice: 'Polly.Joanna' }, 'Goodbye!');
        twiml.hangup();
        conversationStore.delete(CallSid);
      }
    } else {
      // Initial greeting or low confidence
      if (!SpeechResult) {
        twiml.say({ voice: 'Polly.Joanna' }, 
          'Hello! I can help you book an appointment. What service are you interested in?'
        );
      } else {
        twiml.say({ voice: 'Polly.Joanna' }, 
          'Sorry, I didn\'t catch that. Could you repeat?'
        );
      }
      
      twiml.gather({
        input: ['speech'],
        timeout: 5,
        speechTimeout: 'auto',
        action: '/webhook/phone',
        method: 'POST',
      });
    }
    
    res.type('text/xml');
    res.send(twiml.toString());
    
  } catch (error: any) {
    logger.error('Error in phone webhook', error);
    
    const twiml = new VoiceResponse();
    twiml.say({ voice: 'Polly.Joanna' }, 
      'Sorry, there was an error. Please call back later or visit us in person.'
    );
    twiml.hangup();
    
    res.type('text/xml');
    res.send(twiml.toString());
  }
}
