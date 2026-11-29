import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';
import http from 'http';

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-secret-key';
process.env.ADMIN_EMAIL = 'admin@columba.test';
process.env.ADMIN_PASSWORD = 'super-secret-admin-pw';

import { buildMongoUri } from '../config/mongodb.js';
import { authUser } from '../middleware/auth.js';
import adminAuth from '../middleware/adminAuth.js';
import { createRateLimiter } from '../middleware/rateLimit.js';
import userModel from '../models/userModel.js';
import productModel from '../models/productModel.js';
import orderModel from '../models/orderModel.js';
import { loginUser, registerUser, adminLogin } from '../controllers/userController.js';
import { addToCart, updateCart, getUserCart } from '../controllers/cartController.js';
import { placeOrder, allOrdres, userOrders, updateStatus } from '../controllers/orderController.js';
import { listProducts, removeProduct, singleProduct } from '../controllers/productController.js';
import app from '../server.js';

function makeRes() {
  const res = {
    statusCode: 200,
    body: null,
    headers: {},
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(data) {
      this.body = data;
      return this;
    },
    setHeader(k, v) {
      this.headers[k] = v;
    },
  };
  return res;
}

describe('buildMongoUri', () => {
  it('appends db name cleanly without trailing slash', () => {
    expect(buildMongoUri('mongodb+srv://host.mongodb.net')).toBe('mongodb+srv://host.mongodb.net/e-commerce');
  });

  it('strips trailing slashes before appending db name', () => {
    expect(buildMongoUri('mongodb+srv://host.mongodb.net///')).toBe('mongodb+srv://host.mongodb.net/e-commerce');
  });

  it('preserves query parameters after db name', () => {
    expect(buildMongoUri('mongodb+srv://host.mongodb.net/?retryWrites=true&w=majority'))
      .toBe('mongodb+srv://host.mongodb.net/e-commerce?retryWrites=true&w=majority');
  });

  it('returns empty string for falsy input', () => {
    expect(buildMongoUri('')).toBe('');
  });
});

describe('authUser middleware', () => {
  it('returns 401 when token is missing', () => {
    const req = { headers: {} };
    const res = makeRes();
    const next = vi.fn();
    authUser(req, res, next);
    expect(res.statusCode).toBe(401);
    expect(next).not.toHaveBeenCalled();
  });

  it('accepts raw token header and sets req.userId', () => {
    const token = jwt.sign({ id: 'u123' }, process.env.JWT_SECRET);
    const req = { headers: { token } };
    const res = makeRes();
    const next = vi.fn();
    authUser(req, res, next);
    expect(next).toHaveBeenCalledTimes(1);
    expect(req.userId).toBe('u123');
  });

  it('accepts Bearer authorization header', () => {
    const token = jwt.sign({ id: 'u456' }, process.env.JWT_SECRET);
    const req = { headers: { authorization: `Bearer ${token}` } };
    const res = makeRes();
    const next = vi.fn();
    authUser(req, res, next);
    expect(next).toHaveBeenCalledTimes(1);
    expect(req.userId).toBe('u456');
  });

  it('returns 401 for invalid token', () => {
    const req = { headers: { token: 'invalid.jwt.token' } };
    const res = makeRes();
    const next = vi.fn();
    authUser(req, res, next);
    expect(res.statusCode).toBe(401);
    expect(next).not.toHaveBeenCalled();
  });
});

describe('adminAuth middleware', () => {
  it('returns 401 when token missing', () => {
    const req = { headers: {} };
    const res = makeRes();
    const next = vi.fn();
    adminAuth(req, res, next);
    expect(res.statusCode).toBe(401);
  });

  it('returns 403 when token role is not admin', () => {
    const token = jwt.sign({ id: 'u1', role: 'user' }, process.env.JWT_SECRET);
    const req = { headers: { token } };
    const res = makeRes();
    const next = vi.fn();
    adminAuth(req, res, next);
    expect(res.statusCode).toBe(403);
    expect(next).not.toHaveBeenCalled();
  });

  it('calls next when token has admin role', () => {
    const token = jwt.sign({ role: 'admin', email: 'admin@columba.test' }, process.env.JWT_SECRET);
    const req = { headers: { token } };
    const res = makeRes();
    const next = vi.fn();
    adminAuth(req, res, next);
    expect(next).toHaveBeenCalledTimes(1);
  });
});

describe('createRateLimiter', () => {
  const prevEnv = process.env.NODE_ENV;
  afterEach(() => {
    process.env.NODE_ENV = prevEnv;
  });

  it('allows requests up to max and returns 429 afterwards', () => {
    process.env.NODE_ENV = 'production';
    const limiter = createRateLimiter({ windowMs: 60000, max: 2 });
    const req = { ip: '10.0.0.1' };

    const next1 = vi.fn();
    limiter(req, makeRes(), next1);
    expect(next1).toHaveBeenCalled();

    const next2 = vi.fn();
    limiter(req, makeRes(), next2);
    expect(next2).toHaveBeenCalled();

    const res3 = makeRes();
    const next3 = vi.fn();
    limiter(req, res3, next3);
    expect(res3.statusCode).toBe(429);
    expect(res3.headers['Retry-After']).toBeDefined();
    expect(next3).not.toHaveBeenCalled();
  });
});

describe('userController', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('loginUser returns 400 when email or password missing', async () => {
    const res = makeRes();
    await loginUser({ body: { email: 'a@b.com' } }, res);
    expect(res.statusCode).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it('loginUser returns 401 for unknown user', async () => {
    vi.spyOn(userModel, 'findOne').mockResolvedValue(null);
    const res = makeRes();
    await loginUser({ body: { email: 'nobody@test.com', password: 'password123' } }, res);
    expect(res.statusCode).toBe(401);
  });

  it('loginUser returns 200 and token for valid credentials', async () => {
    const hashedPassword = await bcrypt.hash('password123', 4);
    vi.spyOn(userModel, 'findOne').mockResolvedValue({ _id: 'u1', password: hashedPassword });
    const res = makeRes();
    await loginUser({ body: { email: 'User@Test.com', password: 'password123' } }, res);
    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(typeof res.body.token).toBe('string');
  });

  it('registerUser rejects short password with 400', async () => {
    const res = makeRes();
    await registerUser({ body: { name: 'Ali', email: 'ali@test.com', password: '123' } }, res);
    expect(res.statusCode).toBe(400);
  });

  it('registerUser returns 409 when user already exists', async () => {
    vi.spyOn(userModel, 'findOne').mockResolvedValue({ _id: 'existing' });
    const res = makeRes();
    await registerUser({ body: { name: 'Ali', email: 'ali@test.com', password: 'password123' } }, res);
    expect(res.statusCode).toBe(409);
  });

  it('adminLogin returns 401 on wrong password and 200 on valid credentials', async () => {
    const resFail = makeRes();
    await adminLogin({ body: { email: 'admin@columba.test', password: 'wrong' } }, resFail);
    expect(resFail.statusCode).toBe(401);

    const resOk = makeRes();
    await adminLogin({ body: { email: 'admin@columba.test', password: 'super-secret-admin-pw' } }, resOk);
    expect(resOk.statusCode).toBe(200);
    expect(resOk.body.success).toBe(true);
    const decoded = jwt.verify(resOk.body.token, process.env.JWT_SECRET);
    expect(decoded.role).toBe('admin');
  });
});

describe('cartController', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('addToCart validates itemId and size', async () => {
    const res = makeRes();
    await addToCart({ userId: 'u1', body: { itemId: 'p1' } }, res);
    expect(res.statusCode).toBe(400);
  });

  it('addToCart increments cartData and saves', async () => {
    vi.spyOn(userModel, 'findById').mockResolvedValue({ _id: 'u1', cartData: { p1: { M: 1 } } });
    const updateSpy = vi.spyOn(userModel, 'findByIdAndUpdate').mockResolvedValue({});
    const res = makeRes();
    await addToCart({ userId: 'u1', body: { itemId: 'p1', size: 'M' } }, res);
    expect(res.body.success).toBe(true);
    expect(updateSpy).toHaveBeenCalledWith('u1', { cartData: { p1: { M: 2 } } });
  });

  it('updateCart deletes item when quantity is 0', async () => {
    vi.spyOn(userModel, 'findById').mockResolvedValue({ _id: 'u1', cartData: { p1: { M: 2 } } });
    const updateSpy = vi.spyOn(userModel, 'findByIdAndUpdate').mockResolvedValue({});
    const res = makeRes();
    await updateCart({ userId: 'u1', body: { itemId: 'p1', size: 'M', quantity: 0 } }, res);
    expect(res.body.success).toBe(true);
    expect(updateSpy).toHaveBeenCalledWith('u1', { cartData: {} });
  });

  it('getUserCart returns cartData using projection', async () => {
    vi.spyOn(userModel, 'findById').mockReturnValue({
      select: vi.fn().mockResolvedValue({ cartData: { p2: { L: 3 } } }),
    });
    const res = makeRes();
    await getUserCart({ userId: 'u1' }, res);
    expect(res.body).toEqual({ success: true, cartData: { p2: { L: 3 } } });
  });
});

describe('orderController', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('placeOrder rejects empty cart with 400', async () => {
    vi.spyOn(userModel, 'findById').mockReturnValue({
      select: vi.fn().mockResolvedValue({ _id: 'u1', cartData: {} }),
    });
    const res = makeRes();
    await placeOrder({
      userId: 'u1',
      body: { amount: 0, address: { firstName: 'A', lastName: 'B' } },
    }, res);
    expect(res.statusCode).toBe(400);
    expect(res.body.message).toBe('Cart is empty');
  });

  it('placeOrder calculates amount server-side using batch $in lookup', async () => {
    vi.spyOn(userModel, 'findById').mockReturnValue({
      select: vi.fn().mockResolvedValue({ _id: 'u1', cartData: { p1: { M: 2 } } }),
    });
    vi.spyOn(productModel, 'find').mockReturnValue({
      lean: vi.fn().mockResolvedValue([
        { _id: 'p1', name: 'Shirt', price: 45, image: ['img1.webp'] },
      ]),
    });
    let savedOrderData = null;
    vi.spyOn(orderModel.prototype, 'save').mockImplementation(function () {
      savedOrderData = this.toObject ? this.toObject() : this;
      return Promise.resolve(this);
    });
    vi.spyOn(userModel, 'findByIdAndUpdate').mockResolvedValue({});

    const res = makeRes();
    await placeOrder({
      userId: 'u1',
      body: { amount: 1, address: { firstName: 'Sami', lastName: 'Ben' } }, // tampered amount=1
    }, res);

    expect(res.statusCode).toBe(200);
    expect(savedOrderData.amount).toBe(90); // 45 * 2, ignores tampered frontend amount
    expect(savedOrderData.payment).toBe(false);
  });

  it('updateStatus rejects invalid status and updates valid status', async () => {
    const badRes = makeRes();
    await updateStatus({ body: { orderId: 'o1', status: 'Hacked' } }, badRes);
    expect(badRes.statusCode).toBe(400);

    vi.spyOn(orderModel, 'findByIdAndUpdate').mockResolvedValue({ _id: 'o1', status: 'Shipped' });
    const okRes = makeRes();
    await updateStatus({ body: { orderId: 'o1', status: 'Shipped' } }, okRes);
    expect(okRes.statusCode).toBe(200);
  });

  it('allOrdres supports pagination and userOrders returns user orders', async () => {
    vi.spyOn(orderModel, 'find').mockReturnValue({
      sort: vi.fn().mockReturnValue({
        skip: vi.fn().mockReturnValue({
          limit: vi.fn().mockReturnValue({
            lean: vi.fn().mockResolvedValue([{ _id: 'o1' }]),
          }),
        }),
        lean: vi.fn().mockResolvedValue([{ _id: 'o2' }]),
      }),
    });
    vi.spyOn(orderModel, 'countDocuments').mockResolvedValue(1);

    const adminRes = makeRes();
    await allOrdres({ query: { page: '1', limit: '20' } }, adminRes);
    expect(adminRes.statusCode).toBe(200);
    expect(adminRes.body.total).toBe(1);

    const userRes = makeRes();
    await userOrders({ userId: 'u1' }, userRes);
    expect(userRes.statusCode).toBe(200);
    expect(userRes.body.orders.length).toBe(1);
  });
});

describe('productController', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('listProducts returns lean product list', async () => {
    vi.spyOn(productModel, 'find').mockReturnValue({
      lean: vi.fn().mockResolvedValue([{ _id: 'p1', name: 'Cap' }]),
    });
    const res = makeRes();
    await listProducts({}, res);
    expect(res.body).toEqual({ success: true, products: [{ _id: 'p1', name: 'Cap' }] });
  });

  it('removeProduct returns 404 when product does not exist', async () => {
    vi.spyOn(productModel, 'findByIdAndDelete').mockResolvedValue(null);
    const res = makeRes();
    await removeProduct({ body: { id: 'missing' } }, res);
    expect(res.statusCode).toBe(404);
  });

  it('singleProduct validates productId and returns product', async () => {
    const missingRes = makeRes();
    await singleProduct({ body: {} }, missingRes);
    expect(missingRes.statusCode).toBe(400);

    vi.spyOn(productModel, 'findById').mockReturnValue({
      lean: vi.fn().mockResolvedValue({ _id: 'p1', name: 'Jacket' }),
    });
    const okRes = makeRes();
    await singleProduct({ body: { productId: 'p1' } }, okRes);
    expect(okRes.body.product.name).toBe('Jacket');
  });
});

describe('Express app HTTP integration', () => {
  let server;
  let baseUrl;

  beforeEach(async () => {
    await new Promise((resolve) => {
      server = http.createServer(app).listen(0, '127.0.0.1', () => {
        const addr = server.address();
        baseUrl = `http://127.0.0.1:${addr.port}`;
        resolve();
      });
    });
  });

  afterEach(async () => {
    await new Promise((resolve) => server.close(resolve));
  });

  it('GET / returns health status and security headers', async () => {
    const res = await fetch(`${baseUrl}/`);
    const data = await res.json();
    expect(res.status).toBe(200);
    expect(data.success).toBe(true);
    expect(res.headers.get('x-content-type-options')).toBe('nosniff');
    expect(res.headers.get('x-frame-options')).toBe('DENY');
  });

  it('returns 404 JSON on unknown route', async () => {
    const res = await fetch(`${baseUrl}/api/unknown-endpoint`);
    expect(res.status).toBe(404);
    const data = await res.json();
    expect(data.success).toBe(false);
  });

  it('protects /api/cart/get and /api/order/list from unauthenticated requests', async () => {
    const cartRes = await fetch(`${baseUrl}/api/cart/get`, { method: 'POST' });
    expect(cartRes.status).toBe(401);

    const orderRes = await fetch(`${baseUrl}/api/order/list`, { method: 'POST' });
    expect(orderRes.status).toBe(401);
  });
});
