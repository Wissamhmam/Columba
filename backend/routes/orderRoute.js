import express from 'express';

import { placeOrder, allOrdres, userOrders, updateStatus } from '../controllers/orderController.js';
import adminAuth  from '../middleware/adminAuth.js';
import authUser from '../middleware/auth.js';

const orderRouter = express.Router();

//admin features
orderRouter.post('/list',adminAuth, allOrdres);
orderRouter.post('/status',adminAuth, updateStatus);
//payement features
orderRouter.post('/place',authUser, placeOrder);
//user features
orderRouter.post('/userorders',authUser, userOrders);

export default orderRouter;