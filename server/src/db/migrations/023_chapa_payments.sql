-- Chapa payment transactions

CREATE TABLE IF NOT EXISTS payment_transactions (
  id VARCHAR(50) PRIMARY KEY,
  tx_ref VARCHAR(100) NOT NULL UNIQUE,
  provider VARCHAR(30) NOT NULL DEFAULT 'chapa',
  donor_email VARCHAR(255) NOT NULL,
  donor_first_name VARCHAR(100),
  donor_last_name VARCHAR(100),
  donor_phone VARCHAR(50),
  amount DECIMAL(15, 2) NOT NULL,
  currency VARCHAR(3) NOT NULL DEFAULT 'USD',
  donation_type VARCHAR(30) NOT NULL DEFAULT 'general'
    CHECK (donation_type IN ('general', 'package', 'campaign')),
  package_id VARCHAR(50) REFERENCES donation_packages(id) ON DELETE SET NULL,
  campaign_id VARCHAR(50) REFERENCES campaigns(id) ON DELETE SET NULL,
  message TEXT,
  anonymous BOOLEAN DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'success', 'failed', 'cancelled')),
  checkout_url TEXT,
  provider_reference VARCHAR(255),
  provider_payload JSONB,
  paid_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_payment_transactions_status ON payment_transactions(status);
CREATE INDEX IF NOT EXISTS idx_payment_transactions_tx_ref ON payment_transactions(tx_ref);
CREATE INDEX IF NOT EXISTS idx_payment_transactions_donor_email ON payment_transactions(donor_email);
CREATE INDEX IF NOT EXISTS idx_payment_transactions_created ON payment_transactions(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_payment_transactions_campaign ON payment_transactions(campaign_id);

CREATE TABLE IF NOT EXISTS payment_webhook_events (
  id VARCHAR(50) PRIMARY KEY,
  provider VARCHAR(30) NOT NULL DEFAULT 'chapa',
  event_type VARCHAR(100),
  tx_ref VARCHAR(100),
  payload JSONB NOT NULL,
  processed BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_payment_webhook_events_tx_ref ON payment_webhook_events(tx_ref);
CREATE INDEX IF NOT EXISTS idx_payment_webhook_events_processed ON payment_webhook_events(processed);
