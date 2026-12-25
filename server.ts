import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import express, { type Request, type Response } from 'express';
import Razorpay from 'razorpay';
import { z } from 'zod';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';

const createOrderSchema = z.object({
  amountInInr: z.number().finite().positive().max(5000000),
  receipt: z.string().min(3).max(40).regex(/^[a-zA-Z0-9_-]+$/),
  customerName: z.string().min(2).max(100).optional(),
  customerEmail: z.string().email().max(120).optional(),
});

const verifyPaymentSchema = z.object({
  razorpay_order_id: z.string().min(6).max(80).regex(/^[a-zA-Z0-9_]+$/),
  razorpay_payment_id: z.string().min(6).max(80).regex(/^[a-zA-Z0-9_]+$/),
  razorpay_signature: z.string().min(16).max(256).regex(/^[a-fA-F0-9]+$/),
});

function getRazorpayClient(): Razorpay | null {
  const keyId = process.env.RAZORPAY_KEY_ID?.trim();
  const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim();
  if (!keyId || !keySecret) {
    return null;
  }
  return new Razorpay({
    key_id: keyId,
    key_secret: keySecret,
  });
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true, brand: 'Rangvirasat' });
  });

  app.get('/api/config/payments', (_req: Request, res: Response) => {
    const keyId = process.env.RAZORPAY_KEY_ID?.trim() || '';
    const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim() || '';
    const whatsappRaw = process.env.WHATSAPP_BUSINESS_NUMBER?.trim() || '919876543210';
    const whatsappNumber = whatsappRaw.replace(/\D/g, '') || '919876543210';
    const configured = Boolean(keyId && keySecret);
    res.json({
      razorpayConfigured: configured,
      razorpayKeyId: configured ? keyId : null,
      whatsappNumber,
    });
  });

  app.post('/api/payments/razorpay/order', async (req: Request, res: Response) => {
    const parsed = createOrderSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        error: 'Invalid order payment payload.',
        details: parsed.error.flatten().fieldErrors,
      });
      return;
    }

    const client = getRazorpayClient();
    if (!client) {
      res.status(503).json({
        configured: false,
        error:
          'Razorpay payment gateway is not configured yet. Please set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in server environment secrets.',
      });
      return;
    }

    try {
      const amountPaise = Math.round(parsed.data.amountInInr * 100);
      const order = await client.orders.create({
        amount: amountPaise,
        currency: 'INR',
        receipt: parsed.data.receipt,
        notes: {
          brand: 'Rangvirasat',
          customerName: parsed.data.customerName || '',
          customerEmail: parsed.data.customerEmail || '',
        },
      });
      res.json({
        configured: true,
        orderId: order.id,
        amount: order.amount,
        currency: order.currency,
        keyId: process.env.RAZORPAY_KEY_ID?.trim(),
      });
    } catch (err) {
      console.error('Razorpay order creation failed:', err instanceof Error ? err.message : 'Unknown error');
      res.status(502).json({
        error: 'Unable to initiate Razorpay checkout order. Please verify your gateway credentials.',
      });
    }
  });

  app.post('/api/payments/razorpay/verify', (req: Request, res: Response) => {
    const parsed = verifyPaymentSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ verified: false, error: 'Invalid payment verification fields.' });
      return;
    }

    const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim();
    if (!keySecret) {
      res.status(503).json({
        verified: false,
        error: 'Razorpay secret is not configured on the server.',
      });
      return;
    }

    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = parsed.data;
    const expectedHex = crypto
      .createHmac('sha256', keySecret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');

    const expectedBuf = Buffer.from(expectedHex, 'hex');
    const providedBuf = Buffer.from(razorpay_signature, 'hex');

    if (expectedBuf.length !== providedBuf.length || !crypto.timingSafeEqual(expectedBuf, providedBuf)) {
      res.status(400).json({ verified: false, error: 'Payment signature verification failed.' });
      return;
    }

    res.json({
      verified: true,
      orderId: razorpay_order_id,
      paymentId: razorpay_payment_id,
    });
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req: Request, res: Response) => {
        const indexHtml = path.resolve(distDir, 'index.html');
        if (indexHtml.startsWith(distDir + path.sep) && fs.existsSync(indexHtml)) {
          res.sendFile(indexHtml);
        } else {
          res.status(404).send('Build output not found.');
        }
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Rangvirasat server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
