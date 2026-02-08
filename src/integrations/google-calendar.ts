import { google, calendar_v3 } from 'googleapis';
import config from '../config/env';
import { logger } from '../utils/logger';

export interface Booking {
  service: string;
  date: string;
  time: string;
  customerName: string;
  channel: string;
}

export class GoogleCalendarClient {
  private calendar: calendar_v3.Calendar;
  
  constructor() {
    try {
      const credentials = JSON.parse(config.google.serviceAccountKey);
      
      const auth = new google.auth.GoogleAuth({
        credentials,
        scopes: ['https://www.googleapis.com/auth/calendar'],
      });
      
      this.calendar = google.calendar({ version: 'v3', auth });
      logger.info('Google Calendar client initialized');
    } catch (error: any) {
      logger.error('Failed to initialize Google Calendar client', error);
      throw error;
    }
  }
  
  async checkAvailability(date: string, durationMins: number): Promise<string[]> {
    try {
      const [openHour, openMin] = config.business.hoursOpen.split(':').map(Number);
      const [closeHour, closeMin] = config.business.hoursClose.split(':').map(Number);
      
      const startOfDay = new Date(date);
      startOfDay.setHours(openHour, openMin, 0, 0);
      
      const endOfDay = new Date(date);
      endOfDay.setHours(closeHour, closeMin, 0, 0);
      
      // Get existing events
      const response = await this.calendar.events.list({
        calendarId: config.google.calendarId,
        timeMin: startOfDay.toISOString(),
        timeMax: endOfDay.toISOString(),
        singleEvents: true,
        orderBy: 'startTime',
      });
      
      const bookedEvents = response.data.items || [];
      const availableSlots = this.generateAvailableSlots(
        bookedEvents,
        startOfDay,
        endOfDay,
        durationMins
      );
      
      logger.debug(`Found ${availableSlots.length} available slots for ${date}`);
      return availableSlots;
      
    } catch (error: any) {
      logger.error('Failed to check calendar availability', error);
      throw error;
    }
  }
  
  private generateAvailableSlots(
    bookedEvents: calendar_v3.Schema$Event[],
    startOfDay: Date,
    endOfDay: Date,
    durationMins: number
  ): string[] {
    const slots: string[] = [];
    const slotInterval = 30; // Check every 30 minutes
    
    let currentTime = new Date(startOfDay);
    
    while (currentTime < endOfDay) {
      const slotEnd = new Date(currentTime.getTime() + durationMins * 60000);
      
      // Check if this slot overlaps with any booked event
      const isBooked = bookedEvents.some(event => {
        const eventStart = new Date(event.start?.dateTime || '');
        const eventEnd = new Date(event.end?.dateTime || '');
        
        return (currentTime < eventEnd && slotEnd > eventStart);
      });
      
      if (!isBooked && slotEnd <= endOfDay) {
        const hours = currentTime.getHours();
        const mins = currentTime.getMinutes();
        const ampm = hours >= 12 ? 'PM' : 'AM';
        const displayHours = hours % 12 || 12;
        const displayMins = mins.toString().padStart(2, '0');
        
        slots.push(`${displayHours}:${displayMins} ${ampm}`);
      }
      
      currentTime = new Date(currentTime.getTime() + slotInterval * 60000);
    }
    
    return slots;
  }
  
  async createAppointment(booking: Booking): Promise<void> {
    try {
      const [time, period] = booking.time.split(' ');
      const [hours, minutes] = time.split(':').map(Number);
      
      let hour24 = hours;
      if (period === 'PM' && hours !== 12) hour24 += 12;
      if (period === 'AM' && hours === 12) hour24 = 0;
      
      const start = new Date(booking.date);
      start.setHours(hour24, minutes, 0, 0);
      
      const durationMins = config.business.services[booking.service] || 30;
      const end = new Date(start.getTime() + durationMins * 60000);
      
      await this.calendar.events.insert({
        calendarId: config.google.calendarId,
        requestBody: {
          summary: `${booking.service} - ${booking.customerName}`,
          description: `Booked via AI assistant (${booking.channel})`,
          start: {
            dateTime: start.toISOString(),
            timeZone: config.business.timezone,
          },
          end: {
            dateTime: end.toISOString(),
            timeZone: config.business.timezone,
          },
        },
      });
      
      logger.info(`Appointment created: ${booking.service} on ${booking.date} at ${booking.time}`);
      
    } catch (error: any) {
      logger.error('Failed to create appointment', error);
      throw error;
    }
  }
}

export const calendarClient = new GoogleCalendarClient();
