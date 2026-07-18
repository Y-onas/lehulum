import { Router } from 'express';
import { requireAuth } from '../auth/auth.middleware.js';
import { requirePermission } from '../rbac/rbac.middleware.js';
import { validateBody } from '../../shared/middleware/validate.middleware.js';
import { getLimitOffsetParams } from '../../shared/utils/pagination.js';
import { isChapaEnabled, isChapaTestMode, getChapaPublicKey } from './providers/chapa/chapa.config.js';
import { getChapaTestPhone } from './providers/chapa/chapa.phone.js';
import { getExchangeRateInfo } from './exchange-rate.service.js';
import {
  parseChapaWebhookPayload,
  verifyChapaWebhookSignature,
} from './providers/chapa/chapa.webhook.js';
import { initializePaymentSchema } from './payments.validation.js';
import * as paymentsService from './payments.service.js';

const router = Router();

router.get('/status', async (_req, res, next) => {
  try {
    const testMode = isChapaTestMode();
    const exchangeRate = await getExchangeRateInfo();
    res.json({
      success: true,
      data: {
        provider: 'chapa',
        enabled: isChapaEnabled(),
        testMode,
        publicKey: getChapaPublicKey(),
        webhookConfigured: Boolean(process.env.CHAPA_WEBHOOK_SECRET?.trim()),
        testPhone: testMode ? getChapaTestPhone() : null,
        testCard: testMode ? '4200000000000000' : null,
        testInstructions: testMode
          ? 'Use test phone 0912345678 on Chapa checkout. For card pay use 4200000000000000, any future expiry, any CVV.'
          : null,
        usdToEtbRate: exchangeRate.rate,
        exchangeRate,
      },
    });
  } catch (error) {
    next(error);
  }
});

router.get('/exchange-rate', async (_req, res, next) => {
  try {
    const exchangeRate = await getExchangeRateInfo();
    res.json({ success: true, data: exchangeRate });
  } catch (error) {
    next(error);
  }
});

router.get('/chapa/callback', async (req, res, next) => {
  try {
    const txRef = String(req.query.trx_ref || req.query.tx_ref || '');
    const status = String(req.query.status || '');

    if (txRef && status === 'success') {
      await paymentsService.verifyAndUpdatePayment(txRef);
    } else if (txRef && status) {
      await paymentsService.handleChapaWebhook(txRef, status, req.query);
    }

    res.status(200).json({ success: true });
  } catch (error) {
    next(error);
  }
});

router.post(
  '/chapa/initialize',
  validateBody(initializePaymentSchema),
  async (req, res, next) => {
    try {
      const result = await paymentsService.createPaymentIntent(req.body);
      res.status(201).json({
        success: true,
        data: {
          id: result.id,
          txRef: result.tx_ref,
          checkoutUrl: result.checkoutUrl,
          status: result.status,
        },
      });
    } catch (error) {
      next(error);
    }
  }
);

router.get('/chapa/verify/:txRef', async (req, res, next) => {
  try {
    const record = await paymentsService.verifyAndUpdatePayment(req.params.txRef);
    res.json({ success: true, data: record });
  } catch (error) {
    next(error);
  }
});

router.post('/chapa/webhook', async (req: any, res, next) => {
  try {
    const rawBody = req.rawBody as string | undefined;
    if (!rawBody) {
      res.status(400).json({ success: false, error: 'Missing raw body' });
      return;
    }

    const signature = req.get('x-chapa-signature') || req.get('chapa-signature');
    if (!verifyChapaWebhookSignature(rawBody, signature)) {
      res.status(401).json({ success: false, error: 'Invalid webhook signature' });
      return;
    }

    const payload = parseChapaWebhookPayload(rawBody);
    const txRef = payload.tx_ref;
    if (!txRef) {
      res.status(400).json({ success: false, error: 'Missing tx_ref' });
      return;
    }

    await paymentsService.handleChapaWebhook(txRef, payload.status, payload);
    res.status(200).json({ success: true });
  } catch (error) {
    next(error);
  }
});

router.use(requireAuth);

router.get(
  '/manage',
  requirePermission('donations:view'),
  async (req, res, next) => {
    try {
      const { limit, offset } = getLimitOffsetParams(req.query);
      const status = typeof req.query.status === 'string' ? req.query.status : undefined;
      const donationType =
        typeof req.query.donationType === 'string' ? req.query.donationType : undefined;
      const result = await paymentsService.listPayments({ status, donationType, limit, offset });
      res.json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }
);

router.get('/:id', requirePermission('donations:view'), async (req, res, next) => {
  try {
    const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const record = await paymentsService.getPaymentById(id);
    res.json({ success: true, data: record });
  } catch (error) {
    next(error);
  }
});

export default router;
