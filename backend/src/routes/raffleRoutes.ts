import { Router } from 'express';
import { 
  getRaffles, 
  getRaffleById, 
  createRaffle, 
  updateRaffle,
  getMyTickets 
} from '../controllers/raffleController';
import { authenticate, requireAdmin } from '../middleware/auth';
import { validate, createRaffleSchema } from '../middleware/validator';

const router = Router();

/**
 * @route   GET /api/raffles
 * @desc    Get all raffles
 * @access  Public
 */
router.get('/', getRaffles);

/**
 * @route   GET /api/raffles/:id
 * @desc    Get raffle by ID
 * @access  Public
 */
router.get('/:id', getRaffleById);

/**
 * @route   POST /api/raffles
 * @desc    Create new raffle
 * @access  Private (Admin only)
 */
router.post('/', authenticate, requireAdmin, validate(createRaffleSchema), createRaffle);

/**
 * @route   PUT /api/raffles/:id
 * @desc    Update raffle
 * @access  Private (Admin only)
 */
router.put('/:id', authenticate, requireAdmin, updateRaffle);

/**
 * @route   GET /api/raffles/:id/my-tickets
 * @desc    Get user's tickets for a raffle
 * @access  Private
 */
router.get('/:id/my-tickets', authenticate, getMyTickets);

export default router;
