import cron from 'node-cron'
import { connectDB } from './db'
import { Raffle } from '@/models/raffle'
import { Ticket } from '@/models/ticket'
import { User } from '@/models/user'
import { sendEmail, emailTemplates } from './email'

// Check for overdue raffles every hour
export function startScheduler() {
  cron.schedule('0 * * * *', async () => {
    console.log('Checking for overdue raffles...')
    await processOverdueRaffles()
  })
  
  // Send draw reminders daily at 9 AM
  cron.schedule('0 9 * * *', async () => {
    console.log('Sending draw reminders...')
    await sendDrawReminders()
  })
}

async function processOverdueRaffles() {
  try {
    await connectDB()
    
    const overdueRaffles = await Raffle.find({
      status: 'active',
      drawDate: { $lt: new Date() }
    })
    
    for (const raffle of overdueRaffles) {
      console.log(`Processing overdue raffle: ${raffle.title}`)
      
      // Get active tickets
      const activeTickets = await Ticket.find({
        raffleId: raffle._id,
        status: 'active'
      }).populate('userId', 'name email')
      
      if (activeTickets.length > 0) {
        // Auto-draw winner
        const randomIndex = Math.floor(Math.random() * activeTickets.length)
        const winningTicket = activeTickets[randomIndex]
        
        // Update ticket and raffle
        await Ticket.findByIdAndUpdate(winningTicket._id, { status: 'won' })
        await Raffle.findByIdAndUpdate(raffle._id, {
          status: 'completed',
          winnerId: winningTicket.userId._id,
          winnerTicketId: winningTicket._id
        })
        
        // Send winner email
        await sendEmail(
          winningTicket.userId.email,
          'Congratulations! You Won!',
          emailTemplates.winnerAnnouncement(
            winningTicket.userId.name,
            raffle.title,
            raffle.prize
          )
        )
        
        console.log(`Winner selected for ${raffle.title}: ${winningTicket.userId.name}`)
      }
    }
  } catch (error) {
    console.error('Error processing overdue raffles:', error)
  }
}

async function sendDrawReminders() {
  try {
    await connectDB()
    
    // Get raffles drawing in next 24 hours
    const tomorrow = new Date()
    tomorrow.setDate(tomorrow.getDate() + 1)
    
    const upcomingRaffles = await Raffle.find({
      status: 'active',
      drawDate: {
        $gte: new Date(),
        $lte: tomorrow
      }
    })
    
    for (const raffle of upcomingRaffles) {
      const tickets = await Ticket.find({
        raffleId: raffle._id,
        status: 'active'
      }).populate('userId', 'name email')
      
      // Send reminder to all participants
      for (const ticket of tickets) {
        await sendEmail(
          ticket.userId.email,
          'Draw Reminder - Tomorrow!',
          emailTemplates.drawReminder(
            ticket.userId.name,
            raffle.title,
            raffle.drawDate.toLocaleDateString()
          )
        )
      }
    }
  } catch (error) {
    console.error('Error sending draw reminders:', error)
  }
}