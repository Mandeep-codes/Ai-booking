# AI Appointment Booking System

Automated appointment booking for barber/salon via phone calls, WhatsApp, and Instagram DMs.

## Features

✅ **Phone Calls** - Auto-answer and book via voice  
✅ **WhatsApp** - Respond to messages automatically  
✅ **Instagram DMs** - Handle booking requests  
✅ **Google Calendar** - Direct integration, no dashboard needed  
✅ **GDPR Compliant** - No data storage, automatic processing only  
✅ **Single Calendar** - Simple, focused on one business  

## How It Works

1. Customer contacts you via phone/WhatsApp/Instagram
2. AI asks what service they want
3. AI checks your Google Calendar for availability
4. AI offers available time slots
5. Customer confirms
6. Appointment is created in your calendar automatically

**No app to check, no messages to read - fully automated.**

## Quick Start

### 1. Prerequisites

- Node.js 20+
- Google Calendar
- Accounts with:
  - [Twilio](https://console.twilio.com) (for phone)
  - [Meta Business](https://developers.facebook.com) (for WhatsApp/Instagram)
  - [OpenAI](https://platform.openai.com) (for AI)

### 2. Install Dependencies

```bash
npm install
```

### 3. Set Up Environment Variables

```bash
cp .env.example .env
# Edit .env with your credentials (see SETUP.md for detailed instructions)
```

### 4. Run Development Server

```bash
npm run dev
```

### 5. Deploy to Production

See [SETUP.md](docs/SETUP.md) for detailed deployment instructions.

## Project Structure

```
src/
├── index.ts                    # Express server
├── config/
│   └── env.ts                  # Environment config
├── core/
│   ├── booking-engine.ts       # ⭐ Main booking logic
│   └── conversation-state.ts   # In-memory state
├── integrations/
│   ├── google-calendar.ts      # Calendar API
│   ├── openai.ts              # AI extraction
│   └── meta-messaging.ts      # WhatsApp/Instagram
└── webhooks/
    ├── phone.ts               # Twilio handler
    ├── whatsapp.ts            # WhatsApp handler
    └── instagram.ts           # Instagram handler
```

## Key Design Decisions

- **No Database**: Stateless architecture, conversations timeout after 15-30 minutes
- **Single Booking Engine**: Same logic for phone, WhatsApp, and Instagram
- **No Storage**: PII is never stored, only processed in real-time
- **Client-Owned Credentials**: All API keys belong to the business owner
- **Minimal Permissions**: Google Calendar can only read/create events

## Security & Privacy

- ✅ No message logs
- ✅ No call recordings
- ✅ No customer database
- ✅ PII redacted from logs
- ✅ Automatic data cleanup
- ✅ Production credentials isolated

## Documentation

- [**SETUP.md**](docs/SETUP.md) - Complete setup instructions
- [**OUT_OF_SCOPE.md**](docs/OUT_OF_SCOPE.md) - What's NOT included
- [**DEPLOYMENT.md**](docs/DEPLOYMENT.md) - Production deployment guide

## Scripts

```bash
npm run dev          # Run development server with hot reload
npm run build        # Compile TypeScript to JavaScript
npm start            # Run production server
npm run type-check   # Check TypeScript types without building
```

## Support

For issues or questions, see the docs folder or contact your developer.

## License

Proprietary - All rights reserved by the business owner.
