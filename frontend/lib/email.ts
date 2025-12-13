// Email service using Nodemailer (can be replaced with SendGrid, AWS SES, etc.)
import nodemailer from 'nodemailer'

const transporter = nodemailer.createTransporter({
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: 587,
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
})

export async function sendEmail(to: string, subject: string, html: string) {
  try {
    await transporter.sendMail({
      from: process.env.FROM_EMAIL || 'noreply@winsphere.com',
      to,
      subject,
      html,
    })
    console.log(`Email sent to ${to}`)
  } catch (error) {
    console.error('Email send failed:', error)
  }
}

export const emailTemplates = {
  ticketPurchase: (userName: string, raffleName: string, ticketNumbers: string[]) => `
    <h2>🎫 Ticket Purchase Confirmation</h2>
    <p>Hi ${userName},</p>
    <p>Your tickets for <strong>${raffleName}</strong> have been confirmed!</p>
    <p><strong>Ticket Numbers:</strong> ${ticketNumbers.join(', ')}</p>
    <p>Good luck! 🍀</p>
  `,
  
  winnerAnnouncement: (userName: string, raffleName: string, prize: string) => `
    <h2>🎉 Congratulations! You Won!</h2>
    <p>Hi ${userName},</p>
    <p>You are the winner of <strong>${raffleName}</strong>!</p>
    <p><strong>Prize:</strong> ${prize}</p>
    <p>We'll contact you soon for prize delivery details.</p>
  `,
  
  drawReminder: (userName: string, raffleName: string, drawDate: string) => `
    <h2>⏰ Draw Reminder</h2>
    <p>Hi ${userName},</p>
    <p>The draw for <strong>${raffleName}</strong> is happening on ${drawDate}.</p>
    <p>Make sure you have your tickets ready!</p>
  `
}