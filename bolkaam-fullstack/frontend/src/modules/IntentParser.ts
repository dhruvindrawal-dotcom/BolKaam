export type BolKaamIntent =
  | 'CREATE_BILL' | 'ADD_BILL_ITEM' | 'UPDATE_BILL' | 'CONFIRM_BILL' | 'CANCEL_BILL'
  | 'CHECK_BALANCE' | 'LIST_PENDING_PAYMENTS' | 'RECORD_PAYMENT'
  | 'SCHEDULE_REMINDER' | 'CANCEL_REMINDER' | 'SHOW_CUSTOMER_HISTORY'
  | 'SHOW_REPORT' | 'NAVIGATE' | 'SELECT_TEMPLATE' | 'CREATE_CUSTOM_TEMPLATE' | 'UNKNOWN';

export interface ParsedIntent { intent: BolKaamIntent; raw: string; confidence: number; }

export function detectIntent(transcript: string, awaitingConfirmation = false): ParsedIntent {
  const t = transcript.toLowerCase().trim();
  if (awaitingConfirmation) {
    if (/^(haan|ha|yes|sahi hai|theek hai|ok|save)/.test(t)) return { intent: 'CONFIRM_BILL', raw: transcript, confidence: 0.96 };
    if (/^(nahi|no|cancel|galat|ruko)/.test(t)) return { intent: 'CANCEL_BILL', raw: transcript, confidence: 0.92 };
    if (/(nahi|tha|badal|change|advance|reminder|amount)/.test(t)) return { intent: 'UPDATE_BILL', raw: transcript, confidence: 0.9 };
  }
  if (/(kholo|dikhao|dashboard|settings)/.test(t) && !/(purani bills|history|report)/.test(t)) return { intent: 'NAVIGATE', raw: transcript, confidence: 0.9 };
  if (/(apna banao|mujhe .* chahiye)/.test(t)) return { intent: 'CREATE_CUSTOM_TEMPLATE', raw: transcript, confidence: 0.88 };
  if (/(pehla|doosra|teesra|chautha|paanchwa)\s*wala/.test(t)) return { intent: 'SELECT_TEMPLATE', raw: transcript, confidence: 0.92 };
  if (/(de diye|diye|mil gaya|jama kiya|payment mil)/.test(t) && !/(ke ghar|pipe|washer|fan|switch)/.test(t)) return { intent: 'RECORD_PAYMENT', raw: transcript, confidence: 0.91 };
  if (/(sabse zyada|kiska .* baaki|sabhi pending|pending payments batao|kiska kitna baaki)/.test(t)) return { intent: 'LIST_PENDING_PAYMENTS', raw: transcript, confidence: 0.92 };
  if (/(kitna baaki|baaki hai)/.test(t)) return { intent: 'CHECK_BALANCE', raw: transcript, confidence: 0.91 };
  if (/(purani bills|history)/.test(t)) return { intent: 'SHOW_CUSTOMER_HISTORY', raw: transcript, confidence: 0.9 };
  if (/(reminder cancel|cancel kar do)/.test(t)) return { intent: 'CANCEL_REMINDER', raw: transcript, confidence: 0.9 };
  if (/(yaad dilana|reminder|aage kar do)/.test(t) && !/\d+\s*(rupaye|rs)/.test(t)) return { intent: 'SCHEDULE_REMINDER', raw: transcript, confidence: 0.88 };
  if (/(kamai|kitne paise aaye|is mahine|is hafte|report|hisaab batao)/.test(t)) return { intent: 'SHOW_REPORT', raw: transcript, confidence: 0.9 };
  if (/(naya bill|bill banao|rupaye|jama|baaki)/.test(t)) return { intent: 'CREATE_BILL', raw: transcript, confidence: 0.93 };
  return { intent: 'UNKNOWN', raw: transcript, confidence: 0.3 };
}
