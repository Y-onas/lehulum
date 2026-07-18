export type ChapaPaymentStatus = 'pending' | 'success' | 'failed' | 'cancelled';

export interface ChapaInitializeRequest {
  amount: string;
  currency: string;
  email: string;
  first_name: string;
  last_name: string;
  tx_ref: string;
  phone_number?: string;
  callback_url: string;
  return_url: string;
  customization?: {
    title?: string;
    description?: string;
  };
  meta?: Record<string, string>;
}

export interface ChapaInitializeResponse {
  status: string;
  message: string;
  data?: {
    checkout_url: string;
  };
}

export interface ChapaVerifyResponse {
  status: string;
  message: string;
  data?: {
    first_name: string;
    last_name: string;
    email: string;
    currency: string;
    amount: string;
    charge: string;
    mode: string;
    method: string;
    type: string;
    status: string;
    reference: string;
    tx_ref: string;
    customization: Record<string, string>;
    meta: Record<string, string>;
    created_at: string;
    updated_at: string;
  };
}

export interface ChapaWebhookPayload {
  event: string;
  tx_ref: string;
  status: string;
  amount?: string;
  currency?: string;
  email?: string;
  first_name?: string;
  last_name?: string;
  reference?: string;
  [key: string]: unknown;
}
