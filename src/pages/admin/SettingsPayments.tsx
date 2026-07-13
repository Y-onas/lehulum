import { useEffect, useState } from 'react';
import { Loader2, Save } from 'lucide-react';
import { toast } from 'sonner';
import PageHeader from '@/components/admin/shared/PageHeader';
import SettingsTabs from '@/components/admin/shared/SettingsTabs';
import { useAdminAPI } from '@/lib/api-client';
import type { ExchangeRateInfo } from '@/lib/payments/types';

function formatUpdatedAt(value: string | null): string {
  if (!value) return 'Not set';
  return new Date(value).toLocaleString();
}

function sourceLabel(source: ExchangeRateInfo['source']): string {
  if (source === 'manual') return 'Set by admin';
  return 'Environment fallback';
}

export default function SettingsPayments() {
  const api = useAdminAPI();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [rateInput, setRateInput] = useState('');
  const [exchangeRate, setExchangeRate] = useState<ExchangeRateInfo | null>(null);

  const loadRate = async () => {
    setLoading(true);
    try {
      const response = await api.get<{ success: boolean; data: ExchangeRateInfo }>(
        '/payments/exchange-rate'
      );
      setExchangeRate(response.data);
      setRateInput(String(response.data.rate));
    } catch (error: unknown) {
      toast.error(error instanceof Error ? error.message : 'Could not load exchange rate');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRate();
  }, []);

  const handleSave = async () => {
    const rate = Number(rateInput);
    if (!Number.isFinite(rate) || rate <= 0) {
      toast.error('Enter a valid positive exchange rate');
      return;
    }

    setSaving(true);
    try {
      const response = await api.patch<{ success: boolean; data: { usd_to_etb_rate: number } }>(
        '/site-settings',
        { usdToEtbRate: rate }
      );
      const savedRate = Number(response.data.usd_to_etb_rate || rate);
      setExchangeRate({
        rate: savedRate,
        source: 'manual',
        updatedAt: new Date().toISOString(),
      });
      setRateInput(String(savedRate));
      toast.success('Exchange rate saved');
    } catch (error: unknown) {
      toast.error(error instanceof Error ? error.message : 'Could not save exchange rate');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="p-4 lg:p-6 max-w-4xl">
      <PageHeader
        title="Payment Settings"
        subtitle="Configure USD to ETB conversion for donation packages"
      />
      <SettingsTabs activePath="/admin/settings/payments" />

      <div className="bg-white rounded-lg border border-gray-100 p-5 space-y-5">
        <div>
          <h3 className="text-sm font-semibold text-gray-900 mb-1">USD → ETB exchange rate</h3>
          <p className="text-[12px] text-gray-500 mb-4">
            Donation packages are stored in USD but Chapa charges in ETB. Update this rate whenever
            you need to reflect a new conversion value.
          </p>

          {loading ? (
            <div className="flex items-center gap-2 text-[12px] text-gray-500 py-6">
              <Loader2 size={16} className="animate-spin" />
              Loading current rate...
            </div>
          ) : (
            <>
              {exchangeRate && (
                <div className="rounded-md bg-gray-50 border border-gray-100 px-4 py-3 mb-4 text-[12px] text-gray-600 space-y-1">
                  <div>
                    Current rate:{' '}
                    <span className="font-semibold text-gray-900">
                      1 USD = {exchangeRate.rate.toLocaleString()} ETB
                    </span>
                  </div>
                  <div>Source: {sourceLabel(exchangeRate.source)}</div>
                  <div>Last updated: {formatUpdatedAt(exchangeRate.updatedAt)}</div>
                </div>
              )}

              <label className="block text-[12px] font-medium text-gray-700 mb-1.5">
                Rate (ETB per 1 USD)
              </label>
              <input
                type="number"
                min="1"
                step="0.01"
                value={rateInput}
                onChange={(e) => setRateInput(e.target.value)}
                className="w-full max-w-xs px-3 py-2 border border-gray-200 rounded-md text-[12px] outline-none focus:border-brand-yellow"
              />

              <p className="text-[11px] text-gray-400 mt-2">
                Example: $1,600 package at rate {rateInput || '160'} ={' '}
                {Math.round(Number(rateInput || 160) * 1600).toLocaleString()} ETB
              </p>
            </>
          )}
        </div>

        <div className="pt-3 border-t border-gray-100">
          <button
            type="button"
            onClick={handleSave}
            disabled={loading || saving}
            className="flex items-center gap-1.5 px-4 py-2 bg-brand-yellow hover:bg-[#E0B000] disabled:opacity-50 text-brand-black text-[12px] font-medium rounded-md transition-colors"
          >
            {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
            <span>Save rate</span>
          </button>
        </div>
      </div>
    </div>
  );
}
