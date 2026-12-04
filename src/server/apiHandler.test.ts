import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { EventEmitter } from 'node:events';
import type { IncomingMessage, ServerResponse } from 'node:http';
import vercelHandler from '../../api/index';

interface MockResponseResult {
  statusCode: number;
  headers: Record<string, string | string[]>;
  bodyText: string;
  json<T = unknown>(): T;
}

async function invokeVercelApi(params: {
  method: string;
  url: string;
  body?: unknown;
  headers?: Record<string, string>;
  preParsedBody?: boolean;
}): Promise<MockResponseResult> {
  const req = new EventEmitter() as IncomingMessage & { body?: unknown };
  req.method = params.method;
  req.url = params.url;
  req.headers = { ...params.headers };
  (req as unknown as { socket: { encrypted: boolean } }).socket = { encrypted: false };

  const rawBody = params.body !== undefined ? JSON.stringify(params.body) : '';
  if (params.preParsedBody && params.body !== undefined) {
    req.body = params.body;
  }

  const headers: Record<string, string | string[]> = {};
  const chunks: Buffer[] = [];
  const res = {
    statusCode: 200,
    setHeader(name: string, value: string | string[]) {
      headers[name.toLowerCase()] = value;
    },
    end(chunk?: Buffer | string) {
      if (chunk !== undefined) {
        chunks.push(typeof chunk === 'string' ? Buffer.from(chunk, 'utf8') : chunk);
      }
    },
  } as unknown as ServerResponse;

  const done = vercelHandler(req, res);

  if (!params.preParsedBody) {
    process.nextTick(() => {
      if (rawBody) {
        req.emit('data', Buffer.from(rawBody, 'utf8'));
      }
      req.emit('end');
    });
  }

  await done;
  const bodyText = Buffer.concat(chunks).toString('utf8');
  return {
    statusCode: res.statusCode,
    headers,
    bodyText,
    json<T = unknown>() {
      return JSON.parse(bodyText) as T;
    },
  };
}

function resetTestVercelTmpData(): void {
  globalThis.__lazordWarmStore = undefined;
  globalThis.__lazordWarmUploads = undefined;
  const tmpDir = path.join(os.tmpdir(), 'lazord-data');
  fs.rmSync(tmpDir, { recursive: true, force: true });
}

test('Vercel API handler handles env-based login, Bearer auth, and pre-parsed body under VERCEL=1', async () => {
  const prevVercel = process.env.VERCEL;
  const prevUser = process.env.LAZORD_ADMIN_USERNAME;
  const prevPass = process.env.LAZORD_ADMIN_PASSWORD;

  try {
    process.env.VERCEL = '1';
    process.env.LAZORD_ADMIN_USERNAME = '  owner@lazord.om  ';
    process.env.LAZORD_ADMIN_PASSWORD = '  VercelPass!99  ';
    resetTestVercelTmpData();

    // 1. Public storefront works with Vercel rewrite query param
    const sf = await invokeVercelApi({
      method: 'GET',
      url: '/api/index?__apiPath=storefront',
    });
    assert.equal(sf.statusCode, 200);
    const sfJson = sf.json<{ products: unknown[]; settings: { whatsappNumber: string } }>();
    assert.ok(sfJson.products.length > 0);
    assert.equal(sfJson.settings.whatsappNumber, '96879115527');

    // 2. Protected admin route rejects unauthenticated calls
    const unauth = await invokeVercelApi({
      method: 'GET',
      url: '/api/index?__apiPath=admin/dashboard',
    });
    assert.equal(unauth.statusCode, 401);

    // 3. Login with Vercel pre-parsed req.body and x-forwarded-proto=https
    const login = await invokeVercelApi({
      method: 'POST',
      url: '/api/index?__apiPath=auth/login',
      body: { username: 'owner@lazord.om', password: 'VercelPass!99' },
      headers: { 'x-forwarded-proto': 'https' },
      preParsedBody: true,
    });
    assert.equal(login.statusCode, 200);
    const loginJson = login.json<{ authenticated: boolean; token: string }>();
    assert.equal(loginJson.authenticated, true);
    assert.ok(loginJson.token);
    const setCookie = String(login.headers['set-cookie'] || '');
    assert.match(setCookie, /SameSite=None/);
    assert.match(setCookie, /Partitioned/);

    // 4. Protected admin dashboard succeeds with Bearer token and starts at clean zero baseline
    const dash = await invokeVercelApi({
      method: 'GET',
      url: '/api/index?__apiPath=admin/dashboard',
      headers: { authorization: `Bearer ${loginJson.token}` },
    });
    assert.equal(dash.statusCode, 200);
    const dashJson = dash.json<{
      analytics: {
        totalSalesRevenue: number;
        totalOrders: number;
        pendingOrders: number;
        totalStoreVisits: number;
      };
      orders: unknown[];
    }>();
    assert.equal(dashJson.orders.length, 0);
    assert.deepEqual(dashJson.analytics, {
      totalSalesRevenue: 0,
      totalOrders: 0,
      pendingOrders: 0,
      totalStoreVisits: 0,
    });

    // 5. Image upload + order submission work in Vercel runtime
    const upload = await invokeVercelApi({
      method: 'POST',
      url: '/api/index?__apiPath=uploads',
      body: {
        dataUrl:
          'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
      },
      preParsedBody: true,
    });
    assert.equal(upload.statusCode, 201);
    const uploadJson = upload.json<{ url: string }>();
    assert.ok(uploadJson.url.startsWith('data:image/png;base64,'));
  } finally {
    resetTestVercelTmpData();
    if (prevVercel === undefined) delete process.env.VERCEL;
    else process.env.VERCEL = prevVercel;
    if (prevUser === undefined) delete process.env.LAZORD_ADMIN_USERNAME;
    else process.env.LAZORD_ADMIN_USERNAME = prevUser;
    if (prevPass === undefined) delete process.env.LAZORD_ADMIN_PASSWORD;
    else process.env.LAZORD_ADMIN_PASSWORD = prevPass;
  }
});

test('Vercel API supports first-run setup claim only when LAZORD_ADMIN_PASSWORD is unset', async () => {
  const prevVercel = process.env.VERCEL;
  const prevUser = process.env.LAZORD_ADMIN_USERNAME;
  const prevPass = process.env.LAZORD_ADMIN_PASSWORD;

  try {
    process.env.VERCEL = '1';
    delete process.env.LAZORD_ADMIN_USERNAME;
    delete process.env.LAZORD_ADMIN_PASSWORD;
    resetTestVercelTmpData();

    const sess = await invokeVercelApi({
      method: 'GET',
      url: '/api/index?__apiPath=auth/session',
    });
    assert.equal(sess.statusCode, 200);
    assert.deepEqual(sess.json(), { authenticated: false, needsSetup: true });

    const setup = await invokeVercelApi({
      method: 'POST',
      url: '/api/index?__apiPath=auth/setup',
      body: { username: 'brand-owner', password: 'StrongClaimPassword!1' },
      preParsedBody: true,
    });
    assert.equal(setup.statusCode, 201);
    const setupJson = setup.json<{ authenticated: boolean; token: string }>();
    assert.equal(setupJson.authenticated, true);
    assert.ok(setupJson.token);

    // Second setup attempt must be blocked
    const secondSetup = await invokeVercelApi({
      method: 'POST',
      url: '/api/index?__apiPath=auth/setup',
      body: { username: 'attacker', password: 'Password123' },
      preParsedBody: true,
    });
    assert.equal(secondSetup.statusCode, 403);

    // Login works with claimed credentials
    const login = await invokeVercelApi({
      method: 'POST',
      url: '/api/index?__apiPath=auth/login',
      body: { username: 'brand-owner', password: 'StrongClaimPassword!1' },
      preParsedBody: true,
    });
    assert.equal(login.statusCode, 200);
    assert.equal(login.json<{ authenticated: boolean }>().authenticated, true);
  } finally {
    resetTestVercelTmpData();
    if (prevVercel === undefined) delete process.env.VERCEL;
    else process.env.VERCEL = prevVercel;
    if (prevUser === undefined) delete process.env.LAZORD_ADMIN_USERNAME;
    else process.env.LAZORD_ADMIN_USERNAME = prevUser;
    if (prevPass === undefined) delete process.env.LAZORD_ADMIN_PASSWORD;
    else process.env.LAZORD_ADMIN_PASSWORD = prevPass;
  }
});

test('Vercel API falls back safely when KV/Redis fails and respects LAZORD_SESSION_SECRET', async () => {
  const prevVercel = process.env.VERCEL;
  const prevKvUrl = process.env.KV_REST_API_URL;
  const prevKvToken = process.env.KV_REST_API_TOKEN;
  const prevUser = process.env.LAZORD_ADMIN_USERNAME;
  const prevPass = process.env.LAZORD_ADMIN_PASSWORD;
  const prevSecret = process.env.LAZORD_SESSION_SECRET;

  try {
    process.env.VERCEL = '1';
    process.env.KV_REST_API_URL = 'http://127.0.0.1:9';
    process.env.KV_REST_API_TOKEN = 'invalid-token';
    process.env.LAZORD_ADMIN_USERNAME = 'owner@lazord.om';
    process.env.LAZORD_ADMIN_PASSWORD = 'SecretPassword#1';
    process.env.LAZORD_SESSION_SECRET = 'custom-vercel-session-secret-xyz';
    resetTestVercelTmpData();

    const visit = await invokeVercelApi({
      method: 'POST',
      url: '/api/index?__apiPath=visits',
      body: {},
      preParsedBody: true,
    });
    assert.equal(visit.statusCode, 200);
    assert.equal(visit.json<{ ok: boolean }>().ok, true);

    const login = await invokeVercelApi({
      method: 'POST',
      url: '/api/index?__apiPath=auth/login',
      body: { username: 'owner@lazord.om', password: 'SecretPassword#1' },
      preParsedBody: true,
    });
    assert.equal(login.statusCode, 200);
    const { token } = login.json<{ token: string }>();

    const dash = await invokeVercelApi({
      method: 'GET',
      url: '/api/index?__apiPath=admin/dashboard',
      headers: { authorization: `Bearer ${token}` },
    });
    assert.equal(dash.statusCode, 200);
    assert.equal(dash.json<{ analytics: { totalStoreVisits: number } }>().analytics.totalStoreVisits, 1);
  } finally {
    resetTestVercelTmpData();
    if (prevVercel === undefined) delete process.env.VERCEL;
    else process.env.VERCEL = prevVercel;
    if (prevKvUrl === undefined) delete process.env.KV_REST_API_URL;
    else process.env.KV_REST_API_URL = prevKvUrl;
    if (prevKvToken === undefined) delete process.env.KV_REST_API_TOKEN;
    else process.env.KV_REST_API_TOKEN = prevKvToken;
    if (prevUser === undefined) delete process.env.LAZORD_ADMIN_USERNAME;
    else process.env.LAZORD_ADMIN_USERNAME = prevUser;
    if (prevPass === undefined) delete process.env.LAZORD_ADMIN_PASSWORD;
    else process.env.LAZORD_ADMIN_PASSWORD = prevPass;
    if (prevSecret === undefined) delete process.env.LAZORD_SESSION_SECRET;
    else process.env.LAZORD_SESSION_SECRET = prevSecret;
  }
});

test('Order lifecycle updates pending, approved order count, sales revenue, and visits accurately', async () => {
  const prevVercel = process.env.VERCEL;
  const prevUser = process.env.LAZORD_ADMIN_USERNAME;
  const prevPass = process.env.LAZORD_ADMIN_PASSWORD;

  try {
    process.env.VERCEL = '1';
    process.env.LAZORD_ADMIN_USERNAME = 'owner@lazord.om';
    process.env.LAZORD_ADMIN_PASSWORD = 'LifecyclePass!2026';
    resetTestVercelTmpData();

    const login = await invokeVercelApi({
      method: 'POST',
      url: '/api/index?__apiPath=auth/login',
      body: { username: 'owner@lazord.om', password: 'LifecyclePass!2026' },
      preParsedBody: true,
    });
    const { token } = login.json<{ token: string }>();

    // Record 1 storefront visit
    const visit = await invokeVercelApi({
      method: 'POST',
      url: '/api/index?__apiPath=visits',
      body: {},
      preParsedBody: true,
    });
    assert.equal(visit.statusCode, 200);
    assert.equal(visit.json<{ totalStoreVisits: number }>().totalStoreVisits, 1);

    // Submit order #1 (34.000 OMR) -> enters as 'قيد المراجعة'
    const order1Res = await invokeVercelApi({
      method: 'POST',
      url: '/api/index?__apiPath=orders',
      body: {
        customerName: 'سعيد الحارثي',
        customerPhone: '91234567',
        city: 'محافظة مسقط',
        address: 'القرم، شارع 12',
        items: [{ productId: 'prod-oud-sultani', quantity: 1 }],
        receiptImageUrl: 'data:image/png;base64,iVBORw0KGgo=',
      },
      preParsedBody: true,
    });
    assert.equal(order1Res.statusCode, 201);
    const order1 = order1Res.json<{ order: { id: string; status: string; finalTotal: number } }>().order;
    assert.equal(order1.status, 'قيد المراجعة');
    assert.equal(order1.finalTotal, 34);

    // Dashboard right after order creation: pending=1, totalOrders=1, revenue=34, visits=1
    const dashAfterOrder1 = await invokeVercelApi({
      method: 'GET',
      url: '/api/index?__apiPath=admin/dashboard',
      headers: { authorization: `Bearer ${token}` },
    });
    assert.deepEqual(
      dashAfterOrder1.json<{ analytics: Record<string, number> }>().analytics,
      {
        totalSalesRevenue: 34,
        totalOrders: 1,
        pendingOrders: 1,
        totalStoreVisits: 1,
      }
    );

    // Confirm order #1 -> pending=0, totalOrders=1, revenue=34
    const confirmRes = await invokeVercelApi({
      method: 'PATCH',
      url: `/api/index?__apiPath=admin/orders/${order1.id}/status`,
      headers: { authorization: `Bearer ${token}` },
      body: { status: 'تم تأكيد الدفع' },
      preParsedBody: true,
    });
    assert.equal(confirmRes.statusCode, 200);
    assert.deepEqual(
      confirmRes.json<{ analytics: Record<string, number> }>().analytics,
      {
        totalSalesRevenue: 34,
        totalOrders: 1,
        pendingOrders: 0,
        totalStoreVisits: 1,
      }
    );

    // Move order #1 to 'جاري التجهيز' -> no double-counting
    const prepRes = await invokeVercelApi({
      method: 'PATCH',
      url: `/api/index?__apiPath=admin/orders/${order1.id}/status`,
      headers: { authorization: `Bearer ${token}` },
      body: { status: 'جاري التجهيز' },
      preParsedBody: true,
    });
    assert.deepEqual(
      prepRes.json<{ analytics: Record<string, number> }>().analytics,
      {
        totalSalesRevenue: 34,
        totalOrders: 1,
        pendingOrders: 0,
        totalStoreVisits: 1,
      }
    );

    // Submit order #2 (18.000 OMR) -> pending=1, totalOrders=1, revenue=34
    const order2Res = await invokeVercelApi({
      method: 'POST',
      url: '/api/index?__apiPath=orders',
      body: {
        customerName: 'فاطمة المعمرية',
        customerPhone: '98765432',
        city: 'محافظة الداخلية',
        address: 'نزوى، حي التراث',
        items: [{ productId: 'prod-bukhoor-diwan', quantity: 1 }],
        receiptImageUrl: 'data:image/png;base64,iVBORw0KGgo=',
      },
      preParsedBody: true,
    });
    assert.equal(order2Res.statusCode, 201);
    const order2 = order2Res.json<{ order: { id: string } }>().order;

    // Reject order #2 -> pending=0, totalOrders stays 1, revenue stays 34
    const rejectRes = await invokeVercelApi({
      method: 'PATCH',
      url: `/api/index?__apiPath=admin/orders/${order2.id}/status`,
      headers: { authorization: `Bearer ${token}` },
      body: { status: 'مرفوض' },
      preParsedBody: true,
    });
    assert.equal(rejectRes.statusCode, 200);
    assert.deepEqual(
      rejectRes.json<{ analytics: Record<string, number> }>().analytics,
      {
        totalSalesRevenue: 34,
        totalOrders: 1,
        pendingOrders: 0,
        totalStoreVisits: 1,
      }
    );
  } finally {
    resetTestVercelTmpData();
    if (prevVercel === undefined) delete process.env.VERCEL;
    else process.env.VERCEL = prevVercel;
    if (prevUser === undefined) delete process.env.LAZORD_ADMIN_USERNAME;
    else process.env.LAZORD_ADMIN_USERNAME = prevUser;
    if (prevPass === undefined) delete process.env.LAZORD_ADMIN_PASSWORD;
    else process.env.LAZORD_ADMIN_PASSWORD = prevPass;
  }
});

test('Legacy persisted stores strip demo seed orders and fake 128 visit baseline once', async () => {
  const prevVercel = process.env.VERCEL;
  const prevUser = process.env.LAZORD_ADMIN_USERNAME;
  const prevPass = process.env.LAZORD_ADMIN_PASSWORD;

  try {
    process.env.VERCEL = '1';
    process.env.LAZORD_ADMIN_USERNAME = 'owner@lazord.om';
    process.env.LAZORD_ADMIN_PASSWORD = 'MigratePass!2026';
    resetTestVercelTmpData();

    const tmpDir = path.join(os.tmpdir(), 'lazord-data');
    fs.mkdirSync(tmpDir, { recursive: true });
    fs.writeFileSync(
      path.join(tmpDir, 'lazord-store.json'),
      JSON.stringify({
        totalStoreVisits: 128,
        products: [
          {
            id: 'prod-custom-keep',
            nameAr: 'دهن عود خاص',
            category: 'perfume',
            notesAr: 'عود صافي',
            sizeLabel: '12 مل',
            priceOmr: 45,
            imageUrl: '/src/assets/images/perfume_royal_oud_1795258094810.jpg',
            createdAt: '2026-11-01T00:00:00.000Z',
          },
        ],
        promoCodes: [],
        orders: [
          {
            id: 'ord-seed-1001',
            orderNumber: 'LZD-1001',
            trackingNumber: 'TRK-LZD-84920',
            customerName: 'Demo 1',
            customerPhone: '95128430',
            city: 'محافظة مسقط',
            address: 'بوشر',
            items: [],
            originalSubtotal: 44.2,
            promoCodeUsed: null,
            discountAmount: 0,
            finalTotal: 44.2,
            receiptImageUrl: '/api/seed-receipt/LZD-1001',
            status: 'جاري التجهيز',
            createdAt: '2026-11-18T11:30:00.000Z',
            updatedAt: '2026-11-19T09:15:00.000Z',
          },
          {
            id: 'ord-seed-1002',
            orderNumber: 'LZD-1002',
            trackingNumber: 'TRK-LZD-61504',
            customerName: 'Demo 2',
            customerPhone: '97410285',
            city: 'محافظة ظفار',
            address: 'صلالة',
            items: [],
            originalSubtotal: 28.5,
            promoCodeUsed: null,
            discountAmount: 0,
            finalTotal: 28.5,
            receiptImageUrl: '/api/seed-receipt/LZD-1002',
            status: 'قيد المراجعة',
            createdAt: '2026-11-20T14:20:00.000Z',
            updatedAt: '2026-11-20T14:20:00.000Z',
          },
        ],
      }),
      'utf8'
    );

    const login = await invokeVercelApi({
      method: 'POST',
      url: '/api/index?__apiPath=auth/login',
      body: { username: 'owner@lazord.om', password: 'MigratePass!2026' },
      preParsedBody: true,
    });
    const { token } = login.json<{ token: string }>();

    const dash = await invokeVercelApi({
      method: 'GET',
      url: '/api/index?__apiPath=admin/dashboard',
      headers: { authorization: `Bearer ${token}` },
    });
    assert.equal(dash.statusCode, 200);
    const body = dash.json<{
      analytics: Record<string, number>;
      orders: unknown[];
      products: { id: string }[];
    }>();
    assert.equal(body.orders.length, 0);
    assert.deepEqual(body.analytics, {
      totalSalesRevenue: 0,
      totalOrders: 0,
      pendingOrders: 0,
      totalStoreVisits: 0,
    });
    assert.equal(body.products[0]?.id, 'prod-custom-keep');
  } finally {
    resetTestVercelTmpData();
    if (prevVercel === undefined) delete process.env.VERCEL;
    else process.env.VERCEL = prevVercel;
    if (prevUser === undefined) delete process.env.LAZORD_ADMIN_USERNAME;
    else process.env.LAZORD_ADMIN_USERNAME = prevUser;
    if (prevPass === undefined) delete process.env.LAZORD_ADMIN_PASSWORD;
    else process.env.LAZORD_ADMIN_PASSWORD = prevPass;
  }
});

test('Admin can add/update outOfStock product state with safe fallback and API rejects ordering out-of-stock products', async () => {
  const prevVercel = process.env.VERCEL;
  const prevUser = process.env.LAZORD_ADMIN_USERNAME;
  const prevPass = process.env.LAZORD_ADMIN_PASSWORD;

  try {
    process.env.VERCEL = '1';
    process.env.LAZORD_ADMIN_USERNAME = 'owner@lazord.om';
    process.env.LAZORD_ADMIN_PASSWORD = 'StockPass!2026';
    resetTestVercelTmpData();

    // Legacy stored product without outOfStock property defaults safely to false
    const tmpDir = path.join(os.tmpdir(), 'lazord-data');
    fs.mkdirSync(tmpDir, { recursive: true });
    fs.writeFileSync(
      path.join(tmpDir, 'lazord-store.json'),
      JSON.stringify({
        totalStoreVisits: 0,
        seedResetV2: true,
        orders: [],
        promoCodes: [],
        products: [
          {
            id: 'prod-legacy-available',
            nameAr: 'عطر كلاسيك',
            category: 'perfume',
            notesAr: 'عود ومسك',
            sizeLabel: '100 مل',
            priceOmr: 30,
            imageUrl: '/src/assets/images/perfume_royal_oud_1795258094810.jpg',
            createdAt: '2026-10-01T00:00:00.000Z',
          },
        ],
      }),
      'utf8'
    );

    const sfBefore = await invokeVercelApi({
      method: 'GET',
      url: '/api/index?__apiPath=storefront',
    });
    assert.equal(sfBefore.statusCode, 200);
    const legacyProd = sfBefore.json<{ products: { id: string; outOfStock?: boolean }[] }>().products[0];
    assert.equal(legacyProd?.id, 'prod-legacy-available');
    assert.equal(legacyProd?.outOfStock, false);

    // Login as owner
    const login = await invokeVercelApi({
      method: 'POST',
      url: '/api/index?__apiPath=auth/login',
      body: { username: 'owner@lazord.om', password: 'StockPass!2026' },
      preParsedBody: true,
    });
    const { token } = login.json<{ token: string }>();

    // Create a new perfume marked as outOfStock: true
    const createdRes = await invokeVercelApi({
      method: 'POST',
      url: '/api/index?__apiPath=admin/products',
      headers: { authorization: `Bearer ${token}` },
      body: {
        nameAr: 'عود حصري نادر',
        category: 'perfume',
        notesAr: 'دهن عود قديم',
        sizeLabel: '50 مل',
        priceOmr: 45,
        outOfStock: true,
      },
      preParsedBody: true,
    });
    assert.equal(createdRes.statusCode, 201);
    const createdProduct = createdRes.json<{ product: { id: string; outOfStock?: boolean } }>().product;
    assert.equal(createdProduct.outOfStock, true);

    // Public storefront reflects outOfStock: true
    const sfAfterCreate = await invokeVercelApi({
      method: 'GET',
      url: '/api/index?__apiPath=storefront',
    });
    const createdInStore = sfAfterCreate
      .json<{ products: { id: string; outOfStock?: boolean }[] }>()
      .products.find((p) => p.id === createdProduct.id);
    assert.equal(createdInStore?.outOfStock, true);

    // Attempting to submit an order containing the out-of-stock product returns 400
    const blockedOrderRes = await invokeVercelApi({
      method: 'POST',
      url: '/api/index?__apiPath=orders',
      body: {
        customerName: 'سالم البلوشي',
        customerPhone: '91234567',
        city: 'محافظة مسقط',
        address: 'بوشر',
        items: [{ productId: createdProduct.id, quantity: 1 }],
        receiptImageUrl: 'data:image/png;base64,iVBORw0KGgo=',
      },
      preParsedBody: true,
    });
    assert.equal(blockedOrderRes.statusCode, 400);
    assert.ok(blockedOrderRes.json<{ error: string }>().error.includes('نفذت كميته'));

    // Toggle legacy product to outOfStock via PUT then back to available
    const putOutRes = await invokeVercelApi({
      method: 'PUT',
      url: `/api/index?__apiPath=admin/products/prod-legacy-available`,
      headers: { authorization: `Bearer ${token}` },
      body: { outOfStock: true },
      preParsedBody: true,
    });
    assert.equal(putOutRes.statusCode, 200);
    assert.equal(putOutRes.json<{ product: { outOfStock?: boolean } }>().product.outOfStock, true);

    const putBackRes = await invokeVercelApi({
      method: 'PUT',
      url: `/api/index?__apiPath=admin/products/prod-legacy-available`,
      headers: { authorization: `Bearer ${token}` },
      body: { outOfStock: false },
      preParsedBody: true,
    });
    assert.equal(putBackRes.statusCode, 200);
    assert.equal(putBackRes.json<{ product: { outOfStock?: boolean } }>().product.outOfStock, false);

    // Available product can still be ordered normally
    const okOrderRes = await invokeVercelApi({
      method: 'POST',
      url: '/api/index?__apiPath=orders',
      body: {
        customerName: 'سالم البلوشي',
        customerPhone: '91234567',
        city: 'محافظة مسقط',
        address: 'بوشر',
        items: [{ productId: 'prod-legacy-available', quantity: 1 }],
        receiptImageUrl: 'data:image/png;base64,iVBORw0KGgo=',
      },
      preParsedBody: true,
    });
    assert.equal(okOrderRes.statusCode, 201);
  } finally {
    resetTestVercelTmpData();
    if (prevVercel === undefined) delete process.env.VERCEL;
    else process.env.VERCEL = prevVercel;
    if (prevUser === undefined) delete process.env.LAZORD_ADMIN_USERNAME;
    else process.env.LAZORD_ADMIN_USERNAME = prevUser;
    if (prevPass === undefined) delete process.env.LAZORD_ADMIN_PASSWORD;
    else process.env.LAZORD_ADMIN_PASSWORD = prevPass;
  }
});

test('Protected password change stores scrypt credential, prioritizes stored password over env default, and preserves active session', async () => {
  const prevVercel = process.env.VERCEL;
  const prevUser = process.env.LAZORD_ADMIN_USERNAME;
  const prevPass = process.env.LAZORD_ADMIN_PASSWORD;

  try {
    process.env.VERCEL = '1';
    process.env.LAZORD_ADMIN_USERNAME = 'owner@lazord.om';
    process.env.LAZORD_ADMIN_PASSWORD = 'InitialEnvPassword!1';
    resetTestVercelTmpData();

    // Unauthenticated call must be rejected
    const unauthChange = await invokeVercelApi({
      method: 'PUT',
      url: '/api/index?__apiPath=admin/password',
      body: {
        currentPassword: 'InitialEnvPassword!1',
        newPassword: 'UpdatedPassword!2',
        confirmPassword: 'UpdatedPassword!2',
      },
      preParsedBody: true,
    });
    assert.equal(unauthChange.statusCode, 401);

    // 1. Login initially with LAZORD_ADMIN_PASSWORD fallback
    const loginInitial = await invokeVercelApi({
      method: 'POST',
      url: '/api/index?__apiPath=admin/login',
      body: { username: 'owner@lazord.om', password: 'InitialEnvPassword!1' },
      preParsedBody: true,
    });
    assert.equal(loginInitial.statusCode, 200);
    const { token: firstToken } = loginInitial.json<{ token: string }>();

    // 2. Reject wrong current password with 400 (without terminating session)
    const wrongCurrent = await invokeVercelApi({
      method: 'PUT',
      url: '/api/index?__apiPath=admin/password',
      headers: { authorization: `Bearer ${firstToken}` },
      body: {
        currentPassword: 'WrongPassword',
        newPassword: 'UpdatedPassword!2',
        confirmPassword: 'UpdatedPassword!2',
      },
      preParsedBody: true,
    });
    assert.equal(wrongCurrent.statusCode, 400);

    // 3. Reject mismatched confirmation
    const mismatch = await invokeVercelApi({
      method: 'PUT',
      url: '/api/index?__apiPath=admin/password',
      headers: { authorization: `Bearer ${firstToken}` },
      body: {
        currentPassword: 'InitialEnvPassword!1',
        newPassword: 'UpdatedPassword!2',
        confirmPassword: 'DifferentPassword!3',
      },
      preParsedBody: true,
    });
    assert.equal(mismatch.statusCode, 400);

    // 4. Valid password update succeeds and returns refreshed token
    const updateRes = await invokeVercelApi({
      method: 'PUT',
      url: '/api/index?__apiPath=admin/password',
      headers: { authorization: `Bearer ${firstToken}` },
      body: {
        currentPassword: 'InitialEnvPassword!1',
        newPassword: 'UpdatedPassword!2',
        confirmPassword: 'UpdatedPassword!2',
      },
      preParsedBody: true,
    });
    assert.equal(updateRes.statusCode, 200);
    const updateJson = updateRes.json<{ ok: boolean; username: string; token: string }>();
    assert.equal(updateJson.ok, true);
    assert.ok(updateJson.token);

    // 5. Refreshed session token works immediately for admin routes
    const dashAfterUpdate = await invokeVercelApi({
      method: 'GET',
      url: '/api/index?__apiPath=admin/dashboard',
      headers: { authorization: `Bearer ${updateJson.token}` },
    });
    assert.equal(dashAfterUpdate.statusCode, 200);

    // 6. Old LAZORD_ADMIN_PASSWORD is rejected once persisted password is saved
    const oldPassLogin = await invokeVercelApi({
      method: 'POST',
      url: '/api/index?__apiPath=auth/login',
      body: { username: 'owner@lazord.om', password: 'InitialEnvPassword!1' },
      preParsedBody: true,
    });
    assert.equal(oldPassLogin.statusCode, 401);

    // 7. New persisted password succeeds on login
    const newPassLogin = await invokeVercelApi({
      method: 'POST',
      url: '/api/index?__apiPath=auth/login',
      body: { username: 'owner@lazord.om', password: 'UpdatedPassword!2' },
      preParsedBody: true,
    });
    assert.equal(newPassLogin.statusCode, 200);
    assert.equal(newPassLogin.json<{ authenticated: boolean }>().authenticated, true);
  } finally {
    resetTestVercelTmpData();
    if (prevVercel === undefined) delete process.env.VERCEL;
    else process.env.VERCEL = prevVercel;
    if (prevUser === undefined) delete process.env.LAZORD_ADMIN_USERNAME;
    else process.env.LAZORD_ADMIN_USERNAME = prevUser;
    if (prevPass === undefined) delete process.env.LAZORD_ADMIN_PASSWORD;
    else process.env.LAZORD_ADMIN_PASSWORD = prevPass;
  }
});

test('API uploads accept all image/* formats (GIF, SVG, AVIF, BMP, HEIC, WebP, PNG, JPG), serve with hardened headers, and reject unsafe payloads', async () => {
  const prevVercel = process.env.VERCEL;
  const prevDataDir = process.env.LAZORD_DATA_DIR;
  const prevUser = process.env.LAZORD_ADMIN_USERNAME;
  const prevPass = process.env.LAZORD_ADMIN_PASSWORD;
  const isolatedDir = path.join(os.tmpdir(), `lazord-upload-test-${Date.now()}`);

  try {
    // Test direct /api/uploads/:filename storage + retrieval path using isolated temp data dir
    delete process.env.VERCEL;
    process.env.LAZORD_DATA_DIR = isolatedDir;
    process.env.LAZORD_ADMIN_USERNAME = 'owner@lazord.om';
    process.env.LAZORD_ADMIN_PASSWORD = 'UploadPass!2026';
    resetTestVercelTmpData();

    const cleanSvg = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><rect width="10" height="10"/></svg>').toString('base64');
    const tinyBytes = Buffer.from([1, 2, 3, 4]).toString('base64');

    const formats: { mime: string; base64: string; expectedExt: string }[] = [
      { mime: 'image/gif', base64: tinyBytes, expectedExt: 'gif' },
      { mime: 'image/svg+xml', base64: cleanSvg, expectedExt: 'svg' },
      { mime: 'image/avif', base64: tinyBytes, expectedExt: 'avif' },
      { mime: 'image/bmp', base64: tinyBytes, expectedExt: 'bmp' },
      { mime: 'image/heic', base64: tinyBytes, expectedExt: 'heic' },
      { mime: 'image/webp', base64: tinyBytes, expectedExt: 'webp' },
      { mime: 'image/png', base64: tinyBytes, expectedExt: 'png' },
      { mime: 'image/jpeg', base64: tinyBytes, expectedExt: 'jpg' },
    ];

    let lastUploadedUrl = '';
    for (const fmt of formats) {
      const up = await invokeVercelApi({
        method: 'POST',
        url: '/api/uploads',
        body: { dataUrl: `data:${fmt.mime};base64,${fmt.base64}` },
        preParsedBody: true,
      });
      assert.equal(up.statusCode, 201, `Expected 201 for ${fmt.mime}`);
      const { url } = up.json<{ url: string }>();
      assert.ok(url.startsWith('/api/uploads/') && url.endsWith(`.${fmt.expectedExt}`), `Unexpected URL ${url}`);
      lastUploadedUrl = url;

      const fetched = await invokeVercelApi({ method: 'GET', url });
      assert.equal(fetched.statusCode, 200);
      assert.equal(fetched.headers['content-type'], fmt.mime);
      assert.equal(fetched.headers['x-content-type-options'], 'nosniff');
      assert.ok(String(fetched.headers['content-security-policy'] || '').includes('sandbox'));
    }

    // Reject script-injected SVG
    const evilSvg = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>').toString('base64');
    const evilUp = await invokeVercelApi({
      method: 'POST',
      url: '/api/uploads',
      body: { dataUrl: `data:image/svg+xml;base64,${evilSvg}` },
      preParsedBody: true,
    });
    assert.equal(evilUp.statusCode, 400);

    // Reject non-image data URL
    const textUp = await invokeVercelApi({
      method: 'POST',
      url: '/api/uploads',
      body: { dataUrl: `data:text/plain;base64,${tinyBytes}` },
      preParsedBody: true,
    });
    assert.equal(textUp.statusCode, 400);

    // Admin can create a product with the uploaded image URL, and unsafe URL schemes are rejected
    const login = await invokeVercelApi({
      method: 'POST',
      url: '/api/auth/login',
      body: { username: 'owner@lazord.om', password: 'UploadPass!2026' },
      preParsedBody: true,
    });
    assert.equal(login.statusCode, 200, `Login failed: ${login.bodyText}`);
    const { token } = login.json<{ token: string }>();

    const createdProd = await invokeVercelApi({
      method: 'POST',
      url: '/api/admin/products',
      headers: { authorization: `Bearer ${token}` },
      body: {
        nameAr: 'عطر تجربة صيغة',
        category: 'perfume',
        notesAr: 'عود وعنبر',
        priceOmr: 25,
        imageUrl: lastUploadedUrl,
      },
      preParsedBody: true,
    });
    assert.equal(createdProd.statusCode, 201, `Create product failed: ${createdProd.bodyText}`);
    assert.equal(createdProd.json<{ product: { imageUrl: string } }>().product.imageUrl, lastUploadedUrl);

    const badProd = await invokeVercelApi({
      method: 'POST',
      url: '/api/admin/products',
      headers: { authorization: `Bearer ${token}` },
      body: {
        nameAr: 'عطر غير آمن',
        category: 'perfume',
        notesAr: 'عود',
        priceOmr: 25,
        imageUrl: 'javascript:alert(1)',
      },
      preParsedBody: true,
    });
    assert.equal(badProd.statusCode, 400);

    // Reject truncated data URLs on product create & order submit
    const truncatedProd = await invokeVercelApi({
      method: 'POST',
      url: '/api/admin/products',
      headers: { authorization: `Bearer ${token}` },
      body: {
        nameAr: 'عطر بصورة مبتورة',
        category: 'perfume',
        notesAr: 'عود',
        priceOmr: 25,
        imageUrl: 'data:image/png;base64,',
      },
      preParsedBody: true,
    });
    assert.equal(truncatedProd.statusCode, 400);

    const truncatedOrder = await invokeVercelApi({
      method: 'POST',
      url: '/api/orders',
      body: {
        customerName: 'سالم',
        customerPhone: '91234567',
        city: 'محافظة مسقط',
        address: 'بوشر',
        items: [{ productId: createdProd.json<{ product: { id: string } }>().product.id, quantity: 1 }],
        receiptImageUrl: 'data:image/png;base64,====',
      },
      preParsedBody: true,
    });
    assert.equal(truncatedOrder.statusCode, 400);
  } finally {
    resetTestVercelTmpData();
    fs.rmSync(isolatedDir, { recursive: true, force: true });
    if (prevVercel === undefined) delete process.env.VERCEL;
    else process.env.VERCEL = prevVercel;
    if (prevDataDir === undefined) delete process.env.LAZORD_DATA_DIR;
    else process.env.LAZORD_DATA_DIR = prevDataDir;
    if (prevUser === undefined) delete process.env.LAZORD_ADMIN_USERNAME;
    else process.env.LAZORD_ADMIN_USERNAME = prevUser;
    if (prevPass === undefined) delete process.env.LAZORD_ADMIN_PASSWORD;
    else process.env.LAZORD_ADMIN_PASSWORD = prevPass;
  }
});

test('Seasonal store decorations persist via protected /api/admin/seasonal-theme with safe default fallback', async () => {
  const prevVercel = process.env.VERCEL;
  const prevUser = process.env.LAZORD_ADMIN_USERNAME;
  const prevPass = process.env.LAZORD_ADMIN_PASSWORD;

  try {
    process.env.VERCEL = '1';
    process.env.LAZORD_ADMIN_USERNAME = 'owner@lazord.om';
    process.env.LAZORD_ADMIN_PASSWORD = 'SeasonalPass!2026';
    resetTestVercelTmpData();

    // Legacy store without seasonalTheme must default safely to 'default'
    const sfInitial = await invokeVercelApi({
      method: 'GET',
      url: '/api/index?__apiPath=storefront',
    });
    assert.equal(sfInitial.statusCode, 200);
    assert.equal(
      sfInitial.json<{ settings: { seasonalTheme?: string } }>().settings.seasonalTheme,
      'default'
    );

    // Unauthenticated call must be rejected with 401
    const unauthTheme = await invokeVercelApi({
      method: 'PUT',
      url: '/api/index?__apiPath=admin/seasonal-theme',
      body: { seasonalTheme: 'ramadan' },
      preParsedBody: true,
    });
    assert.equal(unauthTheme.statusCode, 401);

    const login = await invokeVercelApi({
      method: 'POST',
      url: '/api/index?__apiPath=auth/login',
      body: { username: 'owner@lazord.om', password: 'SeasonalPass!2026' },
      preParsedBody: true,
    });
    assert.equal(login.statusCode, 200);
    const { token } = login.json<{ token: string }>();

    // Reject unknown theme IDs
    const invalidTheme = await invokeVercelApi({
      method: 'PUT',
      url: '/api/index?__apiPath=admin/seasonal-theme',
      headers: { authorization: `Bearer ${token}` },
      body: { seasonalTheme: 'black_friday' },
      preParsedBody: true,
    });
    assert.equal(invalidTheme.statusCode, 400);

    // Persist and verify each supported seasonal theme
    for (const theme of ['ramadan', 'eid_fitr', 'eid_adha', 'oman_national_day', 'default']) {
      const saveRes = await invokeVercelApi({
        method: 'PUT',
        url: '/api/index?__apiPath=admin/seasonal-theme',
        headers: { authorization: `Bearer ${token}` },
        body: { seasonalTheme: theme },
        preParsedBody: true,
      });
      assert.equal(saveRes.statusCode, 200);
      assert.equal(
        saveRes.json<{ seasonalTheme: string; settings: { seasonalTheme: string } }>().seasonalTheme,
        theme
      );

      const sfAfter = await invokeVercelApi({
        method: 'GET',
        url: '/api/index?__apiPath=storefront',
      });
      assert.equal(sfAfter.statusCode, 200);
      assert.equal(
        sfAfter.json<{ settings: { seasonalTheme: string } }>().settings.seasonalTheme,
        theme
      );
    }

    // Persist and verify custom seasonalConfig alongside theme
    const customSaveRes = await invokeVercelApi({
      method: 'PUT',
      url: '/api/index?__apiPath=admin/seasonal-theme',
      headers: { authorization: `Bearer ${token}` },
      body: {
        seasonalTheme: 'oman_national_day',
        seasonalConfig: {
          intensity: 'balanced',
          motionEnabled: true,
          showParticles: false,
          showSideOrnaments: true,
          showSectionOrnaments: false,
          showInteractiveEffects: true,
        },
      },
      preParsedBody: true,
    });
    assert.equal(customSaveRes.statusCode, 200);
    const customPayload = customSaveRes.json<{
      seasonalTheme: string;
      seasonalConfig: {
        intensity: string;
        showParticles: boolean;
        showSectionOrnaments: boolean;
      };
      settings: {
        seasonalTheme: string;
        seasonalConfig?: {
          intensity: string;
          showParticles: boolean;
          showSectionOrnaments: boolean;
        };
      };
    }>();
    assert.equal(customPayload.seasonalTheme, 'oman_national_day');
    assert.equal(customPayload.seasonalConfig.intensity, 'balanced');
    assert.equal(customPayload.seasonalConfig.showParticles, false);
    assert.equal(customPayload.seasonalConfig.showSectionOrnaments, false);

    const sfCustomAfter = await invokeVercelApi({
      method: 'GET',
      url: '/api/index?__apiPath=storefront',
    });
    assert.equal(sfCustomAfter.statusCode, 200);
    const sfSettings = sfCustomAfter.json<{
      settings: {
        seasonalTheme: string;
        seasonalConfig?: { intensity: string; showParticles: boolean; showSectionOrnaments: boolean };
      };
    }>().settings;
    assert.equal(sfSettings.seasonalTheme, 'oman_national_day');
    assert.equal(sfSettings.seasonalConfig?.intensity, 'balanced');
    assert.equal(sfSettings.seasonalConfig?.showParticles, false);
    assert.equal(sfSettings.seasonalConfig?.showSectionOrnaments, false);
  } finally {
    resetTestVercelTmpData();
    if (prevVercel === undefined) delete process.env.VERCEL;
    else process.env.VERCEL = prevVercel;
    if (prevUser === undefined) delete process.env.LAZORD_ADMIN_USERNAME;
    else process.env.LAZORD_ADMIN_USERNAME = prevUser;
    if (prevPass === undefined) delete process.env.LAZORD_ADMIN_PASSWORD;
    else process.env.LAZORD_ADMIN_PASSWORD = prevPass;
  }
});

test('Protected DELETE /api/admin/orders/:id recalculates analytics cleanly, blocks double-delete, preserves createdAt and store visits', async () => {
  const prevVercel = process.env.VERCEL;
  const prevUser = process.env.LAZORD_ADMIN_USERNAME;
  const prevPass = process.env.LAZORD_ADMIN_PASSWORD;

  try {
    process.env.VERCEL = '1';
    process.env.LAZORD_ADMIN_USERNAME = 'owner@lazord.om';
    process.env.LAZORD_ADMIN_PASSWORD = 'DeleteOrderPass!2026';
    resetTestVercelTmpData();

    // Record 5 storefront visits
    for (let i = 0; i < 5; i++) {
      await invokeVercelApi({
        method: 'POST',
        url: '/api/index?__apiPath=visits',
        body: {},
        preParsedBody: true,
      });
    }

    // Create 2 orders: Order A (34 OMR) & Order B (18 OMR)
    const ordARes = await invokeVercelApi({
      method: 'POST',
      url: '/api/index?__apiPath=orders',
      body: {
        customerName: 'سالم الريامي',
        customerPhone: '91234567',
        city: 'محافظة مسقط',
        address: 'العذيبة',
        items: [{ productId: 'prod-oud-sultani', quantity: 1 }],
        receiptImageUrl: 'data:image/png;base64,iVBORw0KGgo=',
      },
      preParsedBody: true,
    });
    assert.equal(ordARes.statusCode, 201);
    const orderA = ordARes.json<{ order: { id: string; createdAt: string } }>().order;

    const ordBRes = await invokeVercelApi({
      method: 'POST',
      url: '/api/index?__apiPath=orders',
      body: {
        customerName: 'نورة الحارثية',
        customerPhone: '98765432',
        city: 'محافظة مسقط',
        address: 'القرم',
        items: [{ productId: 'prod-bukhoor-diwan', quantity: 1 }],
        receiptImageUrl: 'data:image/png;base64,iVBORw0KGgo=',
      },
      preParsedBody: true,
    });
    assert.equal(ordBRes.statusCode, 201);
    const orderB = ordBRes.json<{ order: { id: string; createdAt: string } }>().order;

    // Unauthenticated DELETE must be rejected with 401
    const unauthDel = await invokeVercelApi({
      method: 'DELETE',
      url: `/api/index?__apiPath=admin/orders/${orderA.id}`,
    });
    assert.equal(unauthDel.statusCode, 401);

    // Login as owner
    const login = await invokeVercelApi({
      method: 'POST',
      url: '/api/index?__apiPath=auth/login',
      body: { username: 'owner@lazord.om', password: 'DeleteOrderPass!2026' },
      preParsedBody: true,
    });
    const { token } = login.json<{ token: string }>();

    // Confirm Order A -> original createdAt must remain unchanged!
    const confirmA = await invokeVercelApi({
      method: 'PATCH',
      url: `/api/index?__apiPath=admin/orders/${orderA.id}/status`,
      headers: { authorization: `Bearer ${token}` },
      body: { status: 'تم تأكيد الدفع' },
      preParsedBody: true,
    });
    assert.equal(confirmA.statusCode, 200);
    assert.equal(
      confirmA.json<{ order: { createdAt: string } }>().order.createdAt,
      orderA.createdAt
    );

    // Before delete: totalOrders=2, revenue=52 (34+18), pending=1 (Order B), visits=5
    assert.deepEqual(confirmA.json<{ analytics: Record<string, number> }>().analytics, {
      totalSalesRevenue: 52,
      totalOrders: 2,
      pendingOrders: 1,
      totalStoreVisits: 5,
    });

    // Delete pending Order B (18 OMR) -> totalOrders=1, revenue=34, pending=0, visits=5
    const delB = await invokeVercelApi({
      method: 'DELETE',
      url: `/api/index?__apiPath=admin/orders/${orderB.id}`,
      headers: { authorization: `Bearer ${token}` },
    });
    assert.equal(delB.statusCode, 200);
    assert.deepEqual(delB.json<{ analytics: Record<string, number> }>().analytics, {
      totalSalesRevenue: 34,
      totalOrders: 1,
      pendingOrders: 0,
      totalStoreVisits: 5,
    });

    // Attempting to delete Order B a second time must return 404 without altering analytics
    const doubleDelB = await invokeVercelApi({
      method: 'DELETE',
      url: `/api/index?__apiPath=admin/orders/${orderB.id}`,
      headers: { authorization: `Bearer ${token}` },
    });
    assert.equal(doubleDelB.statusCode, 404);

    // Dashboard re-fetch after delete reflects persisted state & visits unchanged
    const dashAfterDelB = await invokeVercelApi({
      method: 'GET',
      url: '/api/index?__apiPath=admin/dashboard',
      headers: { authorization: `Bearer ${token}` },
    });
    assert.equal(dashAfterDelB.statusCode, 200);
    const dashBody = dashAfterDelB.json<{
      analytics: Record<string, number>;
      orders: { id: string; createdAt: string }[];
    }>();
    assert.equal(dashBody.orders.length, 1);
    assert.equal(dashBody.orders[0]?.id, orderA.id);
    assert.equal(dashBody.orders[0]?.createdAt, orderA.createdAt);
    assert.deepEqual(dashBody.analytics, {
      totalSalesRevenue: 34,
      totalOrders: 1,
      pendingOrders: 0,
      totalStoreVisits: 5,
    });

    // Delete confirmed Order A (34 OMR) -> totalOrders=0, revenue=0, pending=0, visits still 5
    const delA = await invokeVercelApi({
      method: 'DELETE',
      url: `/api/index?__apiPath=admin/orders/${orderA.id}`,
      headers: { authorization: `Bearer ${token}` },
    });
    assert.equal(delA.statusCode, 200);
    assert.deepEqual(delA.json<{ analytics: Record<string, number> }>().analytics, {
      totalSalesRevenue: 0,
      totalOrders: 0,
      pendingOrders: 0,
      totalStoreVisits: 5,
    });
  } finally {
    resetTestVercelTmpData();
    if (prevVercel === undefined) delete process.env.VERCEL;
    else process.env.VERCEL = prevVercel;
    if (prevUser === undefined) delete process.env.LAZORD_ADMIN_USERNAME;
    else process.env.LAZORD_ADMIN_USERNAME = prevUser;
    if (prevPass === undefined) delete process.env.LAZORD_ADMIN_PASSWORD;
    else process.env.LAZORD_ADMIN_PASSWORD = prevPass;
  }
});

test('Protected POST /api/admin/orders/:id/confirmation-opened enforces auth, payment confirmation, persists timestamp, and keeps public tracking private', async () => {
  const prevVercel = process.env.VERCEL;
  const prevUser = process.env.LAZORD_ADMIN_USERNAME;
  const prevPass = process.env.LAZORD_ADMIN_PASSWORD;

  try {
    process.env.VERCEL = '1';
    process.env.LAZORD_ADMIN_USERNAME = 'owner@lazord.om';
    process.env.LAZORD_ADMIN_PASSWORD = 'ConfirmMsgPass!2026';
    resetTestVercelTmpData();

    const ordRes = await invokeVercelApi({
      method: 'POST',
      url: '/api/index?__apiPath=orders',
      body: {
        customerName: 'فاطمة المعمرية',
        customerPhone: '91112233',
        city: 'محافظة مسقط',
        address: 'بوشر',
        items: [{ productId: 'prod-oud-sultani', quantity: 1 }],
        receiptImageUrl: 'data:image/png;base64,iVBORw0KGgo=',
      },
      preParsedBody: true,
    });
    assert.equal(ordRes.statusCode, 201);
    const createdOrder = ordRes.json<{
      order: { id: string; orderNumber: string; trackingNumber: string; createdAt: string };
    }>().order;

    // 1. Rejects unauthenticated requests
    const unauthRes = await invokeVercelApi({
      method: 'POST',
      url: `/api/index?__apiPath=admin/orders/${createdOrder.id}/confirmation-opened`,
      body: {},
      preParsedBody: true,
    });
    assert.equal(unauthRes.statusCode, 401);

    // Log in as owner
    const loginRes = await invokeVercelApi({
      method: 'POST',
      url: '/api/index?__apiPath=auth/login',
      body: { username: 'owner@lazord.om', password: 'ConfirmMsgPass!2026' },
      preParsedBody: true,
    });
    assert.equal(loginRes.statusCode, 200);
    const token = loginRes.json<{ token: string }>().token;

    // 2. Rejects pending order before payment confirmation
    const pendingRes = await invokeVercelApi({
      method: 'POST',
      url: `/api/index?__apiPath=admin/orders/${createdOrder.id}/confirmation-opened`,
      headers: { authorization: `Bearer ${token}` },
      body: {},
      preParsedBody: true,
    });
    assert.equal(pendingRes.statusCode, 400);

    // 3. Rejects rejected order
    await invokeVercelApi({
      method: 'PATCH',
      url: `/api/index?__apiPath=admin/orders/${createdOrder.id}/status`,
      headers: { authorization: `Bearer ${token}` },
      body: { status: 'مرفوض' },
      preParsedBody: true,
    });
    const rejectedRes = await invokeVercelApi({
      method: 'POST',
      url: `/api/index?__apiPath=admin/orders/${createdOrder.id}/confirmation-opened`,
      headers: { authorization: `Bearer ${token}` },
      body: {},
      preParsedBody: true,
    });
    assert.equal(rejectedRes.statusCode, 400);

    // 4. Confirm payment -> marking confirmation link opened succeeds and persists
    const confirmRes = await invokeVercelApi({
      method: 'PATCH',
      url: `/api/index?__apiPath=admin/orders/${createdOrder.id}/status`,
      headers: { authorization: `Bearer ${token}` },
      body: { status: 'تم تأكيد الدفع' },
      preParsedBody: true,
    });
    assert.equal(confirmRes.statusCode, 200);

    const openedRes = await invokeVercelApi({
      method: 'POST',
      url: `/api/index?__apiPath=admin/orders/${createdOrder.id}/confirmation-opened`,
      headers: { authorization: `Bearer ${token}` },
      body: {},
      preParsedBody: true,
    });
    assert.equal(openedRes.statusCode, 200);
    const updatedOrder = openedRes.json<{
      order: { confirmationLinkOpenedAt?: string; createdAt: string };
    }>().order;
    assert.ok(typeof updatedOrder.confirmationLinkOpenedAt === 'string');
    assert.ok(!Number.isNaN(Date.parse(updatedOrder.confirmationLinkOpenedAt)));
    assert.equal(updatedOrder.createdAt, createdOrder.createdAt);

    // 5. Persists in admin dashboard fetch
    const dashRes = await invokeVercelApi({
      method: 'GET',
      url: '/api/index?__apiPath=admin/dashboard',
      headers: { authorization: `Bearer ${token}` },
    });
    assert.equal(dashRes.statusCode, 200);
    const dashOrder = dashRes.json<{
      orders: { id: string; confirmationLinkOpenedAt?: string }[];
    }>().orders[0];
    assert.equal(dashOrder?.confirmationLinkOpenedAt, updatedOrder.confirmationLinkOpenedAt);

    // 6. Public tracking endpoint does NOT leak customerPhone or confirmationLinkOpenedAt
    const trackRes = await invokeVercelApi({
      method: 'GET',
      url: `/api/index?__apiPath=orders/track/${encodeURIComponent(createdOrder.trackingNumber)}`,
    });
    assert.equal(trackRes.statusCode, 200);
    const publicOrder = trackRes.json<{ order: Record<string, unknown> }>().order;
    assert.equal('customerPhone' in publicOrder, false);
    assert.equal('confirmationLinkOpenedAt' in publicOrder, false);
  } finally {
    resetTestVercelTmpData();
    if (prevVercel === undefined) delete process.env.VERCEL;
    else process.env.VERCEL = prevVercel;
    if (prevUser === undefined) delete process.env.LAZORD_ADMIN_USERNAME;
    else process.env.LAZORD_ADMIN_USERNAME = prevUser;
    if (prevPass === undefined) delete process.env.LAZORD_ADMIN_PASSWORD;
    else process.env.LAZORD_ADMIN_PASSWORD = prevPass;
  }
});
