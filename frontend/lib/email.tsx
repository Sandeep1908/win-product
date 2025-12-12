import { Resend } from "resend"

const resend = new Resend(process.env.RESEND_API_KEY)

interface SendEmailParams {
  to: string
  subject: string
  html: string
}

export async function sendEmail({ to, subject, html }: SendEmailParams) {
  try {
    const { data, error } = await resend.emails.send({
      from: "WinSphere <noreply@rafflee.in>",
      to,
      subject,
      html,
    })

    if (error) {
      throw new Error(error.message)
    }

    return data
  } catch (error) {
    console.error("Email send error:", error)
    throw error
  }
}

export async function sendSubscriptionEmail(email: string) {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: 'Segoe UI', Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #059669 0%, #047857 100%); color: white; padding: 30px; text-align: center; border-radius: 12px 12px 0 0; }
        .content { background: #f9fafb; padding: 30px; border-radius: 0 0 12px 12px; }
        .footer { text-align: center; padding: 20px; color: #6b7280; font-size: 14px; }
        h1 { margin: 0; font-size: 28px; }
        .btn { display: inline-block; background: #059669; color: white; padding: 14px 28px; text-decoration: none; border-radius: 8px; font-weight: 600; margin-top: 20px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Welcome to WinSphere!</h1>
        </div>
        <div class="content">
          <p>Thank you for subscribing to WinSphere updates!</p>
          <p>You'll be the first to know about:</p>
          <ul>
            <li>New exciting raffles</li>
            <li>Exclusive early-bird offers</li>
            <li>Winner announcements</li>
            <li>Special promotions</li>
          </ul>
          <p>Get ready to win big!</p>
          <a href="https://rafflee.in/raffles" class="btn">Browse Raffles</a>
        </div>
        <div class="footer">
          <p>&copy; ${new Date().getFullYear()} WinSphere. All rights reserved.</p>
          <p>rafflee.in</p>
        </div>
      </div>
    </body>
    </html>
  `

  return sendEmail({
    to: email,
    subject: "Welcome to WinSphere - Your Gateway to Winning!",
    html,
  })
}

export function getVerificationEmailTemplate(name: string, verificationUrl: string): string {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: 'Segoe UI', Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #059669 0%, #047857 100%); color: white; padding: 30px; text-align: center; border-radius: 12px 12px 0 0; }
        .content { background: #f9fafb; padding: 30px; border-radius: 0 0 12px 12px; }
        .footer { text-align: center; padding: 20px; color: #6b7280; font-size: 14px; }
        h1 { margin: 0; font-size: 28px; }
        .btn { display: inline-block; background: #059669; color: white; padding: 14px 28px; text-decoration: none; border-radius: 8px; font-weight: 600; margin-top: 20px; }
        .code { background: #e5e7eb; padding: 15px; border-radius: 8px; font-family: monospace; font-size: 18px; text-align: center; margin: 20px 0; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Verify Your Email</h1>
        </div>
        <div class="content">
          <p>Hi ${name},</p>
          <p>Welcome to WinSphere! Please verify your email address to complete your registration.</p>
          <p>Click the button below to verify:</p>
          <a href="${verificationUrl}" class="btn">Verify Email</a>
          <p style="margin-top: 20px; font-size: 14px; color: #6b7280;">This link will expire in 24 hours. If you didn't create an account, you can safely ignore this email.</p>
        </div>
        <div class="footer">
          <p>&copy; ${new Date().getFullYear()} WinSphere. All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>
  `
}

export function getPasswordResetTemplate(name: string, resetUrl: string): string {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: 'Segoe UI', Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #059669 0%, #047857 100%); color: white; padding: 30px; text-align: center; border-radius: 12px 12px 0 0; }
        .content { background: #f9fafb; padding: 30px; border-radius: 0 0 12px 12px; }
        .footer { text-align: center; padding: 20px; color: #6b7280; font-size: 14px; }
        h1 { margin: 0; font-size: 28px; }
        .btn { display: inline-block; background: #059669; color: white; padding: 14px 28px; text-decoration: none; border-radius: 8px; font-weight: 600; margin-top: 20px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Reset Your Password</h1>
        </div>
        <div class="content">
          <p>Hi ${name},</p>
          <p>We received a request to reset your password for your WinSphere account.</p>
          <p>Click the button below to create a new password:</p>
          <a href="${resetUrl}" class="btn">Reset Password</a>
          <p style="margin-top: 20px; font-size: 14px; color: #6b7280;">This link will expire in 1 hour. If you didn't request a password reset, you can safely ignore this email.</p>
        </div>
        <div class="footer">
          <p>&copy; ${new Date().getFullYear()} WinSphere. All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>
  `
}

export function getTicketPurchaseTemplate(
  name: string,
  raffleName: string,
  ticketNumbers: string[],
  totalAmount: number,
): string {
  const ticketList = ticketNumbers.map((num) => `<li style="padding: 5px 0;">${num}</li>`).join("")

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: 'Segoe UI', Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #059669 0%, #047857 100%); color: white; padding: 30px; text-align: center; border-radius: 12px 12px 0 0; }
        .content { background: #f9fafb; padding: 30px; border-radius: 0 0 12px 12px; }
        .footer { text-align: center; padding: 20px; color: #6b7280; font-size: 14px; }
        h1 { margin: 0; font-size: 28px; }
        .ticket-box { background: white; border: 2px dashed #059669; border-radius: 8px; padding: 20px; margin: 20px 0; }
        .total { background: #059669; color: white; padding: 15px; border-radius: 8px; text-align: center; font-size: 18px; font-weight: bold; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Purchase Confirmed!</h1>
        </div>
        <div class="content">
          <p>Hi ${name},</p>
          <p>Your ticket purchase for <strong>${raffleName}</strong> has been confirmed!</p>
          <div class="ticket-box">
            <h3 style="margin-top: 0;">Your Ticket Numbers:</h3>
            <ul style="list-style: none; padding: 0; margin: 0;">
              ${ticketList}
            </ul>
          </div>
          <div class="total">
            Total Paid: ₹${totalAmount.toLocaleString()}
          </div>
          <p style="margin-top: 20px;">Good luck! We'll notify you when the winner is announced.</p>
        </div>
        <div class="footer">
          <p>&copy; ${new Date().getFullYear()} WinSphere. All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>
  `
}

export function getWinnerNotificationTemplate(
  name: string,
  raffleName: string,
  prize: string,
  ticketNumber: string,
): string {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: 'Segoe UI', Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%); color: white; padding: 40px; text-align: center; border-radius: 12px 12px 0 0; }
        .content { background: #f9fafb; padding: 30px; border-radius: 0 0 12px 12px; }
        .footer { text-align: center; padding: 20px; color: #6b7280; font-size: 14px; }
        h1 { margin: 0; font-size: 32px; }
        .trophy { font-size: 64px; margin-bottom: 15px; }
        .prize-box { background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%); border: 2px solid #f59e0b; border-radius: 12px; padding: 25px; margin: 25px 0; text-align: center; }
        .prize-title { font-size: 24px; font-weight: bold; color: #92400e; margin-bottom: 10px; }
        .ticket-number { background: #059669; color: white; display: inline-block; padding: 10px 20px; border-radius: 6px; font-family: monospace; font-size: 16px; margin-top: 15px; }
        .btn { display: inline-block; background: #059669; color: white; padding: 14px 28px; text-decoration: none; border-radius: 8px; font-weight: 600; margin-top: 20px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <div class="trophy">🏆</div>
          <h1>CONGRATULATIONS!</h1>
          <p style="margin: 10px 0 0; font-size: 18px;">You're a Winner!</p>
        </div>
        <div class="content">
          <p>Dear ${name},</p>
          <p>We are thrilled to announce that you have won the <strong>${raffleName}</strong> raffle!</p>
          <div class="prize-box">
            <div class="prize-title">Your Prize</div>
            <div style="font-size: 28px; font-weight: bold; color: #1f2937;">${prize}</div>
            <div class="ticket-number">Winning Ticket: ${ticketNumber}</div>
          </div>
          <p>Our team will contact you shortly to arrange the delivery of your prize.</p>
          <p>Thank you for being a part of WinSphere!</p>
          <a href="https://rafflee.in/dashboard/winnings" class="btn">View Your Winnings</a>
        </div>
        <div class="footer">
          <p>&copy; ${new Date().getFullYear()} WinSphere. All rights reserved.</p>
          <p>rafflee.in</p>
        </div>
      </div>
    </body>
    </html>
  `
}
