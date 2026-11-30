import express from 'express';

const app = express();
app.use(express.json());

/**
 * Secure Gemini Hinglish Intent Parser Proxy
 * Never expose GEMINI_API_KEY in frontend code.
 */
app.post('/api/parse-intent', async (req, res) => {
  const { transcript, context } = req.body || {};
  if (!transcript || typeof transcript !== 'string') {
    return res.status(400).json({ error: 'Transcript is required' });
  }
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(501).json({
      error: 'GEMINI_API_KEY not configured on server; use client deterministic IntentParser fallback.',
    });
  }
  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: `Parse this Hindi/Hinglish small-business voice command into structured JSON intent (CREATE_BILL, RECORD_PAYMENT, CHECK_BALANCE, LIST_PENDING_PAYMENTS, SCHEDULE_REMINDER, CANCEL_REMINDER, SHOW_REPORT, NAVIGATE). Do NOT perform final financial math; extract raw item amounts only. Command: "${transcript}". Context: ${JSON.stringify(context || {})}`,
                },
              ],
            },
          ],
          generationConfig: { responseMimeType: 'application/json' },
        }),
      }
    );
    const data = await response.json();
    return res.json(data);
  } catch (err) {
    return res.status(500).json({ error: 'Intent parsing failed' });
  }
});

/**
 * Modular SMS Gateway Endpoint (Simulated / MSG91 / Twilio)
 * Owner approval is strictly required before dispatching.
 */
app.post('/api/sms/send', async (req, res) => {
  const { to, message, ownerApproved } = req.body || {};
  if (!ownerApproved) {
    return res.status(403).json({ error: 'Owner approval is required before sending SMS reminders.' });
  }
  if (!to || !message) {
    return res.status(400).json({ error: 'Phone number and message are required.' });
  }
  const provider = process.env.SMS_PROVIDER || 'simulated';
  if (provider === 'simulated') {
    return res.json({
      delivered: false,
      simulated: true,
      provider: 'simulated',
      status: 'sent_simulated',
      messageId: `SIM-${Date.now()}`,
      note: 'Simulated SMS logged. Configure MSG91 or Twilio credentials for live carrier delivery.',
    });
  }
  // MSG91 / Twilio hooks read process.env.MSG91_AUTH_KEY or TWILIO_* here
  return res.status(501).json({ error: `Provider ${provider} requires live credentials in .env` });
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`BolKaam secure backend listening on :${PORT}`));
