// Email service - Console logging for development, configure SMTP for production
export async function sendEmail(to: string, subject: string, html: string) {
  try {
    // Development: Log to console
    if (process.env.NODE_ENV === 'development') {
      console.log('\n📧 EMAIL (Development Mode):')
      console.log('To:', to)
      console.log('Subject:', subject)
      console.log('Body:', html.substring(0, 200) + '...')
      console.log('---\n')
      return
    }

    // Production: Use Resend or Nodemailer
    if (process.env.RESEND_API_KEY) {
      // Use Resend (recommended for production)
      const { Resend } = await import('resend')
      const resend = new Resend(process.env.RESEND_API_KEY)
      await resend.emails.send({
        from: process.env.FROM_EMAIL || 'WinSphere <noreply@winsphere.com>',
        to,
        subject,
        html,
      })
      console.log(`✅ Email sent to ${to} via Resend`)
    } else if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
      // Use Nodemailer with SMTP
      const nodemailer = await import('nodemailer')
      const transporter = nodemailer.default.createTransporter({
        host: process.env.SMTP_HOST,
        port: Number(process.env.SMTP_PORT) || 587,
        secure: process.env.SMTP_SECURE === 'true',
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS,
        },
      })
      await transporter.sendMail({
        from: process.env.FROM_EMAIL || 'noreply@winsphere.com',
        to,
        subject,
        html,
      })
      console.log(`✅ Email sent to ${to} via SMTP`)
    } else {
      console.warn('⚠️ Email not configured. Set RESEND_API_KEY or SMTP credentials in .env.local')
      console.log('Email would be sent to:', to, 'Subject:', subject)
    }
  } catch (error) {
    console.error('❌ Email send failed:', error)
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
  `,
  
  passwordReset: (userName: string, resetLink: string) => `
    <h2>🔐 Password Reset Request</h2>
    <p>Hi ${userName},</p>
    <p>Click the link below to reset your password:</p>
    <p><a href="${resetLink}">${resetLink}</a></p>
    <p>This link expires in 1 hour.</p>
  `,
  
  subscription: (email: string) => `
    <h2>📬 Subscription Confirmed</h2>
    <p>Thank you for subscribing to WinSphere!</p>
    <p>You'll receive updates about new raffles and winners.</p>
  `
}

export async function sendPasswordResetEmail(email: string, name: string, resetToken: string) {
  const resetLink = `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/reset-password?token=${resetToken}`
  await sendEmail(email, 'Reset Your Password', emailTemplates.passwordReset(name, resetLink))
}

export async function sendSubscriptionEmail(email: string) {
  await sendEmail(email, 'Welcome to WinSphere', emailTemplates.subscription(email))
}