# Implementation Checklist

Use this checklist to track your progress from setup to production.

## Phase 1: Local Setup (1-2 hours)

### Prerequisites
- [ ] Node.js 20+ installed (`node --version`)
- [ ] Git installed (`git --version`)
- [ ] Code editor installed (VS Code recommended)
- [ ] Terminal/command line access

### Project Setup
- [ ] Extract/clone the ai-booking-system folder
- [ ] Open terminal in project directory
- [ ] Run `npm install`
- [ ] Copy `.env.example` to `.env`
- [ ] Open `.env` in editor

## Phase 2: API Credentials (2-3 hours)

### Google Calendar Setup
- [ ] Create Google Cloud project
- [ ] Enable Google Calendar API
- [ ] Create service account
- [ ] Download service account JSON key
- [ ] Copy entire JSON to `GOOGLE_SERVICE_ACCOUNT_KEY` (one line)
- [ ] Share your calendar with service account email
- [ ] Set permission to "Make changes to events"
- [ ] Copy Calendar ID to `GOOGLE_CALENDAR_ID`

**Reference:** docs/SETUP.md → Section 1

### OpenAI Setup
- [ ] Create account at platform.openai.com
- [ ] Add billing information
- [ ] Generate API key
- [ ] Copy to `OPENAI_API_KEY` in .env
- [ ] Verify key works (should start with `sk-proj-`)

**Reference:** docs/SETUP.md → Section 2

### Twilio Setup (Phone)
- [ ] Create account at twilio.com
- [ ] Verify your phone number
- [ ] Buy a phone number with Voice capability
- [ ] Copy Account SID to `TWILIO_ACCOUNT_SID`
- [ ] Copy Auth Token to `TWILIO_AUTH_TOKEN`
- [ ] Copy phone number to `TWILIO_PHONE_NUMBER`

**Reference:** docs/SETUP.md → Section 3

### Meta Business Setup (WhatsApp & Instagram)
- [ ] Create Meta developer account
- [ ] Create new app (Business type)
- [ ] Add WhatsApp product
- [ ] Get temporary access token → `META_ACCESS_TOKEN`
- [ ] Get Phone Number ID → `META_PHONE_NUMBER_ID`
- [ ] Create random verify token → `META_VERIFY_TOKEN`
- [ ] (Optional) Add Instagram/Messenger product
- [ ] Get Instagram Account ID → `META_INSTAGRAM_ACCOUNT_ID`

**Reference:** docs/SETUP.md → Section 4

### Business Configuration
- [ ] Set `BUSINESS_TIMEZONE` (e.g., America/New_York)
- [ ] Set `BUSINESS_HOURS_OPEN` (e.g., 09:00)
- [ ] Set `BUSINESS_HOURS_CLOSE` (e.g., 18:00)
- [ ] Set `SERVICES` (e.g., Haircut:30,Beard Trim:20)

## Phase 3: Local Testing (30 minutes)

### Start Development Server
- [ ] Run `npm run dev` in terminal
- [ ] Verify server starts on port 3000
- [ ] Check for any error messages
- [ ] Visit http://localhost:3000/health (should return `{"status":"ok"}`)

### Expose Locally with ngrok
- [ ] Install ngrok: `npm install -g ngrok`
- [ ] Run `ngrok http 3000` in new terminal
- [ ] Copy HTTPS URL (e.g., https://abc123.ngrok.io)
- [ ] Keep this running for webhook testing

### Configure Test Webhooks
**Twilio:**
- [ ] Go to console.twilio.com
- [ ] Phone Numbers → Manage → Active Numbers
- [ ] Click your number
- [ ] Voice & Fax → Configure
- [ ] A Call Comes In: Webhook, `https://abc123.ngrok.io/webhook/phone`, POST
- [ ] Save

**WhatsApp:**
- [ ] Go to developers.facebook.com → Your App → WhatsApp → Configuration
- [ ] Webhook → Edit
- [ ] Callback URL: `https://abc123.ngrok.io/webhook/whatsapp`
- [ ] Verify Token: (paste your META_VERIFY_TOKEN)
- [ ] Click "Verify and Save"
- [ ] Subscribe to: messages
- [ ] Green checkmark should appear

**Instagram:**
- [ ] Go to developers.facebook.com → Your App → Messenger → Configuration
- [ ] Webhook → Edit
- [ ] Callback URL: `https://abc123.ngrok.io/webhook/instagram`
- [ ] Verify Token: (same as WhatsApp)
- [ ] Subscribe to: messages
- [ ] Green checkmark should appear

### Test All Channels
**Phone Test:**
- [ ] Call your Twilio number
- [ ] Say "I need a haircut"
- [ ] Say "Tomorrow at 2pm"
- [ ] Say "John Doe"
- [ ] Say "Yes"
- [ ] Check Google Calendar for new event

**WhatsApp Test:**
- [ ] Send message to your WhatsApp test number
- [ ] Type: "Beard trim please"
- [ ] Type: "Friday at 10am"
- [ ] Type: "Jane Smith"
- [ ] Type: "Confirm"
- [ ] Check Google Calendar

**Instagram Test:**
- [ ] DM your Instagram account
- [ ] Type: "Hair coloring"
- [ ] Type: "Next Monday at 3pm"
- [ ] Type: "Alex Johnson"
- [ ] Type: "Yes"
- [ ] Check Google Calendar

### Verify Logs
- [ ] Check terminal for any errors
- [ ] Verify PII is redacted in logs (phone numbers show as [REDACTED])
- [ ] All bookings appear in calendar correctly

## Phase 4: Production Deployment (30-60 minutes)

### Choose Deployment Platform
Pick one:
- [ ] Railway (easiest, recommended)
- [ ] Render (simple, reliable)
- [ ] Fly.io (cheapest)
- [ ] Self-hosted (VPS)

**Reference:** docs/DEPLOYMENT.md → Options

### Pre-Deployment
- [ ] Create production `.env` (never commit this!)
- [ ] All values are PRODUCTION credentials
- [ ] `NODE_ENV=production`
- [ ] Replace Meta temporary token with permanent one
- [ ] Push code to GitHub (if using Railway/Render)

### Deploy

**If using Railway:**
- [ ] Connect GitHub repo in Railway dashboard
- [ ] Add all environment variables (RAW editor)
- [ ] Click Deploy
- [ ] Wait for "Deployed" status
- [ ] Copy production URL

**If using Render:**
- [ ] Create new Web Service
- [ ] Connect GitHub repo
- [ ] Environment: Docker
- [ ] Add environment variables
- [ ] Create Web Service
- [ ] Copy production URL

**If using Fly.io:**
- [ ] Run `fly launch`
- [ ] Run `fly secrets set KEY=VALUE` for each variable
- [ ] Run `fly deploy`
- [ ] Run `fly status` to get URL

**Reference:** docs/DEPLOYMENT.md → Your chosen platform

### Update Production Webhooks

**Twilio:**
- [ ] Phone Numbers → Your number → Configure
- [ ] Webhook: `https://your-production-domain.com/webhook/phone`
- [ ] Save

**WhatsApp:**
- [ ] Meta Dashboard → WhatsApp → Configuration
- [ ] Callback: `https://your-production-domain.com/webhook/whatsapp`
- [ ] Verify and Save

**Instagram:**
- [ ] Meta Dashboard → Messenger → Configuration  
- [ ] Callback: `https://your-production-domain.com/webhook/instagram`
- [ ] Verify and Save

## Phase 5: Production Testing (15 minutes)

### Smoke Tests
- [ ] Health check: `curl https://your-domain.com/health`
- [ ] Call phone number → works
- [ ] Send WhatsApp → works
- [ ] Send Instagram DM → works
- [ ] All create calendar events

### Verify Production Logs
- [ ] Check deployment platform logs
- [ ] No errors showing
- [ ] PII is redacted
- [ ] Bookings being created

### Load Test (Optional)
- [ ] Make 5 simultaneous bookings
- [ ] All succeed without errors
- [ ] Check calendar has all 5 events

## Phase 6: Handoff & Documentation (15 minutes)

### Client Access
- [ ] Share deployment platform login (Railway/Render/Fly)
- [ ] Document how to check logs
- [ ] Document how to restart service
- [ ] Document how to update environment variables

### Credential Ownership
- [ ] Client owns Twilio account
- [ ] Client owns OpenAI account  
- [ ] Client owns Meta developer account
- [ ] Client owns Google Cloud project
- [ ] Developer has NO access to production

### Documentation Handoff
- [ ] Share GETTING_STARTED.md
- [ ] Share docs/QUICK_REFERENCE.md for common tasks
- [ ] Share docs/OUT_OF_SCOPE.md to set expectations
- [ ] Explain how to change business hours/services

### Ongoing Monitoring
- [ ] Client knows where to check Google Calendar
- [ ] Client knows how to view logs
- [ ] Client knows how to contact for support
- [ ] Client has backup of all credentials

## Phase 7: Go Live! 🎉

### Final Verification
- [ ] Call production number → booking works
- [ ] WhatsApp production number → booking works
- [ ] Instagram DM → booking works
- [ ] Verified with real customer (optional)

### Marketing
- [ ] Update website with phone number
- [ ] Update Instagram bio with "DM to book"
- [ ] Update WhatsApp business profile
- [ ] Tell customers about new booking method

### Monitor First Week
- [ ] Day 1: Check logs, verify bookings
- [ ] Day 3: Review any issues
- [ ] Day 7: Check costs (OpenAI, Twilio)
- [ ] Collect feedback from customers

## Troubleshooting Checklist

If something doesn't work:

**General Issues**
- [ ] Check deployment logs
- [ ] Verify all environment variables set
- [ ] Test health endpoint
- [ ] Restart service

**Phone Not Working**
- [ ] Twilio webhook URL correct?
- [ ] Webhook uses POST method?
- [ ] Check Twilio debugger for errors
- [ ] Test with ngrok locally first

**WhatsApp Not Working**
- [ ] Webhook verified (green checkmark)?
- [ ] META_VERIFY_TOKEN matches?
- [ ] Access token valid?
- [ ] Test number added to allow list?

**Calendar Not Working**
- [ ] Calendar shared with service account?
- [ ] Permission is "Make changes to events"?
- [ ] Service account JSON valid?
- [ ] Calendar ID correct?

**High Costs**
- [ ] Check OpenAI usage dashboard
- [ ] Using gpt-4o-mini (not gpt-4)?
- [ ] Getting spam bookings?
- [ ] Unexpected call volume?

## Success Criteria

You're done when:

✅ Customers can call and book automatically  
✅ Customers can WhatsApp and book automatically  
✅ Customers can Instagram DM and book automatically  
✅ All bookings appear in Google Calendar  
✅ No manual intervention required  
✅ Client is happy  
✅ Costs are under budget (~$25/month)  
✅ No data storage/GDPR concerns  

## Next Steps (Phase 2)

After MVP is validated, consider adding:
- Rescheduling/cancellation support
- SMS confirmations
- Multi-staff scheduling
- Payment integration
- Analytics dashboard

But for now: **Keep it simple and ship!**

---

**Estimated Total Time:** 4-6 hours (setup to production)

**Questions?** See docs/QUICK_REFERENCE.md or contact your developer.
