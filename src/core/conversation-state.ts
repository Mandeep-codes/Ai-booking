import { logger } from '../utils/logger';

export interface BookingState {
  sessionId: string;
  stage: 'service' | 'datetime' | 'name' | 'confirm' | 'done';
  service?: string;
  requestedDate?: string;
  requestedTime?: string;
  customerName?: string;
  channel: 'phone' | 'whatsapp' | 'instagram';
  lastUpdated: number;
}

class ConversationStore {
  private store: Map<string, { state: BookingState; expiresAt: number }> = new Map();
  
  constructor() {
    // Clean up expired states every 5 minutes
    setInterval(() => this.cleanup(), 5 * 60 * 1000);
  }
  
  get(sessionId: string): BookingState | null {
    const entry = this.store.get(sessionId);
    if (!entry) return null;
    
    if (Date.now() > entry.expiresAt) {
      this.store.delete(sessionId);
      return null;
    }
    
    return entry.state;
  }
  
  set(sessionId: string, state: BookingState, ttlSeconds: number = 1800): void {
    const expiresAt = Date.now() + (ttlSeconds * 1000);
    this.store.set(sessionId, { state, expiresAt });
  }
  
  delete(sessionId: string): void {
    this.store.delete(sessionId);
  }
  
  private cleanup(): void {
    const now = Date.now();
    let cleaned = 0;
    
    for (const [sessionId, entry] of this.store.entries()) {
      if (now > entry.expiresAt) {
        this.store.delete(sessionId);
        cleaned++;
      }
    }
    
    if (cleaned > 0) {
      logger.debug(`Cleaned up ${cleaned} expired conversation states`);
    }
  }
}

export const conversationStore = new ConversationStore();
