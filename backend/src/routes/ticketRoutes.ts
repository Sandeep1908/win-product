import { Router } from 'express';
import { purchaseTickets, verifyPayment, getMyTickets } from '../controllers/ticketController';
import { authenticate } from '../middleware/auth';
import { validate, purchaseTicketSchema } from '../middleware/validator';

const router = Router();

/**
 * @route   POST /api/tickets/purchase
 * @desc    Purchase tickets (create order)
 * @access  Private
 */
router.post('/purchase', authenticate, validate(purchaseTicketSchema), purchaseTickets);

/**
 * @route   POST /api/tickets/verify-payment
 * @desc    Verify payment and create tickets
 * @access  Private
 */
router.post('/verify-payment', authenticate, verifyPayment);

/**
 * @route   GET /api/tickets/my-tickets
 * @desc    Get all user's tickets
 * @access  Private
 */
router.get('/my-tickets', authenticate, getMyTickets);

export default router;
