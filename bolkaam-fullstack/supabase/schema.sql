-- BolKaam PostgreSQL / Supabase Schema with Row-Level Security (RLS)

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  auth_uid UUID UNIQUE NOT NULL,
  full_name TEXT NOT NULL,
  phone TEXT,
  preferred_language TEXT DEFAULT 'hi-IN',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE businesses (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  owner_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  owner_name TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('plumber', 'electrician', 'tailor', 'hardware', 'general')),
  address TEXT,
  phone TEXT,
  selected_template_id UUID,
  is_demo BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE templates (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  business_id UUID REFERENCES businesses(id) ON DELETE CASCADE,
  slug TEXT NOT NULL,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  fields JSONB NOT NULL, -- [{ key, label, hiLabel, type, required }]
  is_system BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE customers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  business_id UUID NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  normalized_name TEXT NOT NULL,
  phone TEXT,
  sms_opt_out BOOLEAN DEFAULT FALSE,
  is_demo BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE bills (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  business_id UUID NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
  customer_id UUID NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
  template_id UUID REFERENCES templates(id),
  invoice_number TEXT NOT NULL,
  work_description TEXT,
  subtotal NUMERIC(12,2) NOT NULL DEFAULT 0,
  additional_charges NUMERIC(12,2) NOT NULL DEFAULT 0,
  discount NUMERIC(12,2) NOT NULL DEFAULT 0,
  total_amount NUMERIC(12,2) NOT NULL DEFAULT 0,
  paid_amount NUMERIC(12,2) NOT NULL DEFAULT 0,
  remaining_amount NUMERIC(12,2) NOT NULL DEFAULT 0,
  status TEXT NOT NULL CHECK (status IN ('paid', 'partially_paid', 'unpaid', 'overdue')),
  bill_date DATE NOT NULL DEFAULT CURRENT_DATE,
  due_date DATE,
  is_demo BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (business_id, invoice_number)
);

CREATE TABLE bill_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  bill_id UUID NOT NULL REFERENCES bills(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  quantity NUMERIC(10,2) NOT NULL DEFAULT 1,
  unit_price NUMERIC(12,2) NOT NULL DEFAULT 0,
  total_price NUMERIC(12,2) NOT NULL DEFAULT 0,
  item_type TEXT DEFAULT 'material' CHECK (item_type IN ('material', 'labour', 'service', 'garment'))
);

CREATE TABLE payments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  business_id UUID NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
  customer_id UUID NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
  bill_id UUID REFERENCES bills(id) ON DELETE SET NULL,
  amount NUMERIC(12,2) NOT NULL CHECK (amount > 0),
  payment_mode TEXT DEFAULT 'cash' CHECK (payment_mode IN ('cash', 'upi', 'bank', 'other')),
  note TEXT,
  paid_at TIMESTAMPTZ DEFAULT NOW(),
  is_demo BOOLEAN DEFAULT FALSE
);

CREATE TABLE reminders (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  business_id UUID NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
  customer_id UUID NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
  bill_id UUID REFERENCES bills(id) ON DELETE CASCADE,
  pending_amount NUMERIC(12,2) NOT NULL,
  scheduled_date DATE NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('upcoming', 'today', 'overdue', 'sent', 'failed', 'cancelled')),
  message_preview TEXT NOT NULL,
  owner_approved BOOLEAN DEFAULT FALSE,
  delivery_provider TEXT DEFAULT 'simulated',
  sent_at TIMESTAMPTZ,
  is_demo BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE voice_interaction_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  business_id UUID NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
  transcript TEXT NOT NULL,
  detected_intent TEXT NOT NULL,
  parsed_payload JSONB,
  confidence NUMERIC(4,3),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_customers_business ON customers(business_id, normalized_name);
CREATE INDEX idx_bills_business_status ON bills(business_id, status);
CREATE INDEX idx_reminders_business_date ON reminders(business_id, scheduled_date, status);

-- Row Level Security
ALTER TABLE businesses ENABLE ROW LEVEL SECURITY;
ALTER TABLE customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE bills ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE reminders ENABLE ROW LEVEL SECURITY;
ALTER TABLE voice_interaction_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY business_owner_isolation ON businesses
  USING (owner_id IN (SELECT id FROM users WHERE auth_uid = auth.uid()));

CREATE POLICY customer_business_isolation ON customers
  USING (business_id IN (SELECT id FROM businesses WHERE owner_id IN (SELECT id FROM users WHERE auth_uid = auth.uid())));

CREATE POLICY bill_business_isolation ON bills
  USING (business_id IN (SELECT id FROM businesses WHERE owner_id IN (SELECT id FROM users WHERE auth_uid = auth.uid())));

CREATE POLICY payment_business_isolation ON payments
  USING (business_id IN (SELECT id FROM businesses WHERE owner_id IN (SELECT id FROM users WHERE auth_uid = auth.uid())));

CREATE POLICY reminder_business_isolation ON reminders
  USING (business_id IN (SELECT id FROM businesses WHERE owner_id IN (SELECT id FROM users WHERE auth_uid = auth.uid())));
