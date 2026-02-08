import { BookingState } from './conversation-state';
import { GoogleCalendarClient } from '../integrations/google-calendar';
import { OpenAIClient } from '../integrations/openai';
import config from '../config/env';
import { logger } from '../utils/logger';

export interface BookingResponse {
  reply: string;
  newState: BookingState;
}

export class BookingEngine {
  constructor(
    private calendarClient: GoogleCalendarClient,
    private aiClient: OpenAIClient
  ) {}
  
  async processMessage(
    state: BookingState,
    userMessage: string
  ): Promise<BookingResponse> {
    logger.debug(`Processing message in stage: ${state.stage}`);
    
    // Extract intent and entities using AI
    const extracted = await this.aiClient.extractBookingInfo(
      userMessage,
      state.stage
    );
    
    let reply = '';
    const newState = { ...state, lastUpdated: Date.now() };
    
    switch (state.stage) {
      case 'service':
        reply = await this.handleServiceStage(extracted, newState);
        break;
        
      case 'datetime':
        reply = await this.handleDateTimeStage(extracted, newState);
        break;
        
      case 'name':
        reply = await this.handleNameStage(extracted, newState);
        break;
        
      case 'confirm':
        reply = await this.handleConfirmStage(extracted, newState);
        break;
        
      default:
        reply = 'Sorry, something went wrong. Let\'s start over. What service would you like?';
        newState.stage = 'service';
    }
    
    return { reply, newState };
  }
  
  private async handleServiceStage(
    extracted: any,
    state: BookingState
  ): Promise<string> {
    const availableServices = Object.keys(config.business.services);
    
    // Find matching service (case-insensitive)
    const matchedService = availableServices.find(s => 
      extracted.service && s.toLowerCase() === extracted.service.toLowerCase()
    );
    
    if (matchedService) {
      state.service = matchedService;
      state.stage = 'datetime';
      return `Great! You'd like a ${matchedService}. What date and time work best for you?`;
    } else {
      const serviceList = availableServices.join(', ');
      return `I can help you book an appointment! We offer: ${serviceList}. Which service would you like?`;
    }
  }
  
  private async handleDateTimeStage(
    extracted: any,
    state: BookingState
  ): Promise<string> {
    if (!extracted.date || !extracted.time) {
      return 'Could you specify a date and time? For example: "Tomorrow at 2pm" or "Friday at 10am"';
    }
    
    try {
      const durationMins = config.business.services[state.service!] || 30;
      const availableSlots = await this.calendarClient.checkAvailability(
        extracted.date,
        durationMins
      );
      
      // Check if requested time is available
      const isAvailable = availableSlots.some(slot => 
        this.normalizeTime(slot) === this.normalizeTime(extracted.time)
      );
      
      if (isAvailable) {
        state.requestedDate = extracted.date;
        state.requestedTime = extracted.time;
        state.stage = 'name';
        
        const formattedDate = this.formatDate(extracted.date);
        return `Perfect! ${formattedDate} at ${extracted.time} is available. May I have your name for the appointment?`;
      } else {
        if (availableSlots.length === 0) {
          return `Sorry, we're fully booked on ${this.formatDate(extracted.date)}. Could you try another day?`;
        }
        
        const alternatives = availableSlots.slice(0, 5).join(', ');
        return `Sorry, ${extracted.time} is already booked. Available times: ${alternatives}. Which works for you?`;
      }
    } catch (error) {
      logger.error('Error checking availability', error);
      return 'Sorry, I had trouble checking availability. Could you try a different date?';
    }
  }
  
  private async handleNameStage(
    extracted: any,
    state: BookingState
  ): Promise<string> {
    if (extracted.name && extracted.name.length > 1) {
      state.customerName = extracted.name;
      state.stage = 'confirm';
      
      const formattedDate = this.formatDate(state.requestedDate!);
      return `Perfect! Let me confirm: ${state.service} on ${formattedDate} at ${state.requestedTime} for ${extracted.name}. Is this correct? (Yes/No)`;
    } else {
      return 'What name should I put the appointment under?';
    }
  }
  
  private async handleConfirmStage(
    extracted: any,
    state: BookingState
  ): Promise<string> {
    if (extracted.confirmation === true) {
      try {
        await this.calendarClient.createAppointment({
          service: state.service!,
          date: state.requestedDate!,
          time: state.requestedTime!,
          customerName: state.customerName!,
          channel: state.channel,
        });
        
        state.stage = 'done';
        const formattedDate = this.formatDate(state.requestedDate!);
        return `All set! Your ${state.service} is booked for ${formattedDate} at ${state.requestedTime}. See you then!`;
        
      } catch (error) {
        logger.error('Error creating appointment', error);
        return 'Sorry, there was an error booking your appointment. Please try again or call us directly.';
      }
    } else if (extracted.confirmation === false) {
      state.stage = 'service';
      delete state.service;
      delete state.requestedDate;
      delete state.requestedTime;
      delete state.customerName;
      return 'No problem! Let\'s start over. What service would you like to book?';
    } else {
      return 'Please confirm: Is this booking correct? (Yes or No)';
    }
  }
  
  private normalizeTime(time: string): string {
    return time.replace(/\s+/g, '').toUpperCase();
  }
  
  private formatDate(dateStr: string): string {
    const date = new Date(dateStr);
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const months = ['January', 'February', 'March', 'April', 'May', 'June', 
                    'July', 'August', 'September', 'October', 'November', 'December'];
    
    return `${days[date.getDay()]}, ${months[date.getMonth()]} ${date.getDate()}`;
  }
}
