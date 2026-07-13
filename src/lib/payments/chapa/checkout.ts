import type {
  InitializeCheckoutInput,
  InitializeCheckoutResult,
  PaymentProviderStatus,
  PaymentRecord,
} from '../types';

const API_BASE = import.meta.env.VITE_API_URL || '/api';

async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers as Record<string, string> | undefined),
    },
  });

  const body = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(
      body.error || body.message || (typeof body === 'object' && 'details' in body ? JSON.stringify(body.details) : '') || 'Payment request failed'
    );
  }

  return body;
}

export async function getPaymentProviderStatus(): Promise<PaymentProviderStatus> {
  const result = await request<{ success: boolean; data: PaymentProviderStatus }>(
    '/payments/status'
  );
  return result.data;
}

export async function initializeChapaCheckout(
  input: InitializeCheckoutInput
): Promise<InitializeCheckoutResult> {
  const result = await request<{ success: boolean; data: InitializeCheckoutResult }>(
    '/payments/chapa/initialize',
    {
      method: 'POST',
      body: JSON.stringify(input),
    }
  );
  return result.data;
}

export async function verifyChapaPayment(txRef: string): Promise<PaymentRecord> {
  const result = await request<{ success: boolean; data: PaymentRecord }>(
    `/payments/chapa/verify/${encodeURIComponent(txRef)}`
  );
  return result.data;
}

export { initializeChapaCheckout as default };
