# BolKaam — Voice-First Business Assistant ("Aap bolo, BolKaam sambhalega.")

BolKaam is a voice-first AI billing, bookkeeping, and payment reminder assistant built for India's small service providers and shopkeepers (plumbers, electricians, tailors, hardware shops, general businesses).

## Architecture Overview
- **Frontend**: React / TypeScript / Tailwind CSS / Chart.js / Web Speech API (`SpeechRecognition`, `SpeechSynthesis`, `hi-IN`) / IndexedDB + localStorage offline-first persistence.
- **Backend**: Node.js + Express (`backend/server.ts`) acting as a secure proxy for Gemini Hinglish NLU (`/api/parse-intent`) and modular SMS providers (`/api/sms/send`).
- **Database**: PostgreSQL / Supabase (`supabase/schema.sql`) with Row-Level Security (RLS) isolating each business's records.

## 13 Core Modules (`frontend/src/modules/`)
1. `SpeechRecognitionService.ts` — Web Speech API (`hi-IN`) wrapper with capability checks & honest fallback.
2. `SpeechSynthesisService.ts` — Hindi/Hinglish TTS (`hi-IN`) with queue & state management.
3. `AmountParser.ts` — Hindi/Hinglish number words ("ek sau", "dhai sau", "saade teen sau", "do washer 100 rupaye"), currency, and relative date parser ("kal", "teen din baad", "agle Monday").
4. `IntentParser.ts` — Deterministic + optional backend Gemini structured intent parser (`CREATE_BILL`, `UPDATE_BILL`, `CONFIRM_BILL`, `CANCEL_BILL`, `CHECK_BALANCE`, `LIST_PENDING_PAYMENTS`, `RECORD_PAYMENT`, `SCHEDULE_REMINDER`, `CANCEL_REMINDER`, `SHOW_CUSTOMER_HISTORY`, `SHOW_REPORT`, `NAVIGATE`, `SELECT_TEMPLATE`, `CREATE_CUSTOM_TEMPLATE`).
5. `BillGenerator.ts` — Invoice builder with template field mapping and sequential `BK-XXX` numbering.
6. `PaymentCalculator.ts` — Deterministic subtotal, additional charges, discounts, advance, remaining balance, and overpayment/refund validation.
7. `CustomerLedger.ts` — Customer balance aggregation, overdue/partial/paid status, and transaction history.
8. `PaymentManager.ts` — Confirmation-gated payment recording, partial/full invoice settlement, and audit trail.
9. `ReminderScheduler.ts` — Relative date scheduling, auto-cancellation on full payment, and overdue detection.
10. `SMSService.ts` — Modular SMS provider interface (`SimulatedSMSProvider`, `MSG91Provider`, `TwilioProvider`).
11. `AnalyticsService.ts` — Live DB aggregation for daily billing, collections, pending amounts, and monthly trends.
12. `TemplateManager.ts` — 5 pre-installed functional templates (Plumber, Electrician, Tailor, Hardware Shop, General Business) + voice-created custom templates.
13. `VoiceAssistant.ts` — State machine (`idle`, `listening`, `processing`, `speaking`, `awaiting_confirmation`, `success`, `error`) orchestrating the end-to-end voice-to-bill-to-payment loop.

## Browser & API Limitations
- **Web Speech API (`SpeechRecognition`)**: Supported natively in Android Chrome and Desktop Chrome/Edge over HTTPS (or `localhost`). Not supported in Firefox or some iOS webviews; BolKaam detects this honestly and provides a tap/text Hinglish command bar fallback.
- **Offline Speech Recognition**: Browser Web Speech API requires network connectivity to Google's speech servers. Local IndexedDB/localStorage persists all business records offline, while speech recognition requires internet.
- **SMS Delivery**: Demo mode uses `SimulatedSMSProvider` and logs delivery status locally without claiming real carrier delivery. Production requires configuring `SMS_PROVIDER=msg91` or `twilio` and valid credentials in `.env`.

## Environment Variables (`.env.example`)
```env
PORT=4000
SUPABASE_URL=your_supabase_project_url
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
GEMINI_API_KEY=your_gemini_api_key
SMS_PROVIDER=simulated # simulated | msg91 | twilio
MSG91_AUTH_KEY=
MSG91_SENDER_ID=BOLKAM
TWILIO_ACCOUNT_SID=
TWILIO_AUTH_TOKEN=
TWILIO_FROM_NUMBER=
```
