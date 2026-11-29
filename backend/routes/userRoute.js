import express from 'express';
import { loginUser, registerUser, adminLogin } from '../controllers/userController.js';
import { createRateLimiter } from '../middleware/rateLimit.js';

const userRouter = express.Router();
const authLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 30,
  message: 'Too many authentication attempts. Please try again later.',
});

userRouter.post('/register', authLimiter, registerUser);
userRouter.post('/login', authLimiter, loginUser);
userRouter.post('/admin', authLimiter, adminLogin);

export default userRouter;
