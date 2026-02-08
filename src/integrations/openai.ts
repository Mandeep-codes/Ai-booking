import OpenAI from 'openai';
import config from '../config/env';
import { logger } from '../utils/logger';

export interface ExtractedInfo {
  service?: string;
  date?: string;
  time?: string;
  name?: string;
  confirmation?: boolean;
}

export class OpenAIClient {
  private client: OpenAI;
  
  constructor() {
    this.client = new OpenAI({
      apiKey: config.openai.apiKey,
    });
  }
  
  async extractBookingInfo(message: string, stage: string): Promise<ExtractedInfo> {
    const availableServices = Object.keys(config.business.services).join(', ');
    const today = new Date().toISOString().split('T')[0];
    
    const prompt = `
You are extracting booking information from a customer message.
Current stage: ${stage}
Available services: ${availableServices}
Today's date: ${today}

Customer message: "${message}"

Extract the following information if present:
- service: one of [${availableServices}] (match even if misspelled)
- date: YYYY-MM-DD format (convert relative dates like "tomorrow", "next Monday")
- time: HH:MM AM/PM format (e.g., "02:00 PM")
- name: customer's full name
- confirmation: true if customer confirms/agrees, false if they decline/reject, null otherwise

Return ONLY valid JSON with these fields. Only include fields you found with high confidence.
Example: {"service": "Haircut", "date": "2024-03-15", "time": "02:00 PM"}
`;

    try {
      const response = await this.client.chat.completions.create({
        model: 'gpt-4o-mini',
        messages: [
          { role: 'system', content: 'You extract structured booking information. Return only valid JSON.' },
          { role: 'user', content: prompt }
        ],
        response_format: { type: 'json_object' },
        temperature: 0.2,
        max_tokens: 200,
      });
      
      const content = response.choices[0].message.content || '{}';
      const extracted = JSON.parse(content);
      
      logger.debug('Extracted info from OpenAI', { stage, extracted });
      return extracted;
      
    } catch (error: any) {
      logger.error('OpenAI extraction failed', error);
      return {}; // Return empty on failure
    }
  }
}

export const openaiClient = new OpenAIClient();
