import { Request, Response } from 'express';
import Raffle from '../models/Raffle';
import Ticket from '../models/Ticket';

/**
 * Get all active raffles
 * GET /api/raffles
 */
export const getRaffles = async (req: Request, res: Response) => {
  try {
    const { status = 'active', featured } = req.query;
    
    const query: any = {};
    if (status) query.status = status;
    if (featured === 'true') query.featured = true;

    const raffles = await Raffle.find(query)
      .sort({ featured: -1, drawDate: 1 })
      .limit(50);

    res.json({ raffles });
  } catch (error) {
    console.error('Get raffles error:', error);
    res.status(500).json({ error: 'Failed to fetch raffles' });
  }
};

/**
 * Get single raffle by ID
 * GET /api/raffles/:id
 */
export const getRaffleById = async (req: Request, res: Response) => {
  try {
    const raffle = await Raffle.findById(req.params.id);
    
    if (!raffle) {
      return res.status(404).json({ error: 'Raffle not found' });
    }

    res.json({ raffle });
  } catch (error) {
    console.error('Get raffle error:', error);
    res.status(500).json({ error: 'Failed to fetch raffle' });
  }
};

/**
 * Create new raffle (Admin only)
 * POST /api/raffles
 */
export const createRaffle = async (req: Request, res: Response) => {
  try {
    const raffleData = {
      ...req.body,
      soldTickets: 0,
      status: 'draft'
    };

    const raffle = await Raffle.create(raffleData);

    res.status(201).json({
      message: 'Raffle created successfully',
      raffle
    });
  } catch (error) {
    console.error('Create raffle error:', error);
    res.status(500).json({ error: 'Failed to create raffle' });
  }
};

/**
 * Update raffle (Admin only)
 * PUT /api/raffles/:id
 */
export const updateRaffle = async (req: Request, res: Response) => {
  try {
    const raffle = await Raffle.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!raffle) {
      return res.status(404).json({ error: 'Raffle not found' });
    }

    res.json({
      message: 'Raffle updated successfully',
      raffle
    });
  } catch (error) {
    console.error('Update raffle error:', error);
    res.status(500).json({ error: 'Failed to update raffle' });
  }
};

/**
 * Get user's tickets for a raffle
 * GET /api/raffles/:id/my-tickets
 */
export const getMyTickets = async (req: Request, res: Response) => {
  try {
    const tickets = await Ticket.find({
      raffleId: req.params.id,
      userId: req.user?.id
    });

    res.json({ tickets, count: tickets.length });
  } catch (error) {
    console.error('Get tickets error:', error);
    res.status(500).json({ error: 'Failed to fetch tickets' });
  }
};
