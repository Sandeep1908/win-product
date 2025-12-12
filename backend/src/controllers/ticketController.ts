import { Request, Response } from 'express';
import Raffle from '../models/Raffle';
import Ticket from '../models/Ticket';
import Transaction from '../models/Transaction';
import { calculateGST, generateTicketNumber } from '../utils/indianUtils';

/**
 * Purchase tickets (Create Razorpay order)
 * POST /api/tickets/purchase
 */
export const purchaseTickets = async (req: Request, res: Response) => {
  try {
    const { raffleId, quantity } = req.body;
    const userId = req.user?.id;

    // Validate raffle
    const raffle = await Raffle.findById(raffleId);
    if (!raffle) {
      return res.status(404).json({ error: 'Raffle not found' });
    }

    if (raffle.status !== 'active') {
      return res.status(400).json({ error: 'Raffle is not active' });
    }

    if (new Date(raffle.drawDate) < new Date()) {
      return res.status(400).json({ error: 'Raffle has ended' });
    }

    // Check availability
    const availableTickets = raffle.totalTickets - raffle.soldTickets;
    if (quantity > availableTickets) {
      return res.status(400).json({ 
        error: `Only ${availableTickets} tickets available` 
      });
    }

    // Calculate amount with GST
    const baseAmount = raffle.ticketPrice * quantity;
    const { gst, total } = calculateGST(baseAmount);

    // In real implementation, create Razorpay order here
    // For now, we'll simulate it
    const orderId = `order_${Date.now()}`;

    // Create transaction
    const transaction = await Transaction.create({
      userId,
      raffleId,
      amount: total,
      gstAmount: gst,
      ticketCount: quantity,
      status: 'pending',
      razorpayOrderId: orderId
    });

    res.json({
      message: 'Order created successfully',
      orderId,
      amount: Math.round(total * 100), // Convert to paise
      currency: 'INR',
      transactionId: transaction._id,
      breakdown: {
        baseAmount,
        gst,
        total
      }
    });
  } catch (error) {
    console.error('Purchase error:', error);
    res.status(500).json({ error: 'Failed to create order' });
  }
};

/**
 * Verify payment and create tickets
 * POST /api/tickets/verify-payment
 */
export const verifyPayment = async (req: Request, res: Response) => {
  try {
    const { transactionId, paymentId } = req.body;
    const userId = req.user?.id;

    // Find transaction
    const transaction = await Transaction.findOne({
      _id: transactionId,
      userId
    });

    if (!transaction) {
      return res.status(404).json({ error: 'Transaction not found' });
    }

    // In real implementation, verify Razorpay signature here
    // For now, we'll simulate successful payment

    // Update transaction
    transaction.status = 'completed';
    transaction.razorpayPaymentId = paymentId;
    await transaction.save();

    // Create tickets
    const raffle = await Raffle.findById(transaction.raffleId);
    if (!raffle) {
      return res.status(404).json({ error: 'Raffle not found' });
    }

    const tickets = [];
    for (let i = 0; i < transaction.ticketCount; i++) {
      const ticketNumber = generateTicketNumber(
        raffle._id.toString(),
        raffle.soldTickets + i + 1
      );

      const ticket = await Ticket.create({
        userId,
        raffleId: raffle._id,
        ticketNumber
      });

      tickets.push(ticket);
    }

    // Update raffle sold tickets
    raffle.soldTickets += transaction.ticketCount;
    await raffle.save();

    res.json({
      message: 'Payment verified and tickets created',
      tickets
    });
  } catch (error) {
    console.error('Verify payment error:', error);
    res.status(500).json({ error: 'Payment verification failed' });
  }
};

/**
 * Get user's all tickets
 * GET /api/tickets/my-tickets
 */
export const getMyTickets = async (req: Request, res: Response) => {
  try {
    const tickets = await Ticket.find({ userId: req.user?.id })
      .populate('raffleId', 'title prize prizeImage drawDate status')
      .sort({ createdAt: -1 });

    res.json({ tickets });
  } catch (error) {
    console.error('Get tickets error:', error);
    res.status(500).json({ error: 'Failed to fetch tickets' });
  }
};
