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
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #10b981;">🎫 Ticket Purchase Confirmation</h2>
      <p>Hi ${userName},</p>
      <p>Your tickets for <strong>${raffleName}</strong> have been confirmed!</p>
      <p><strong>Ticket Numbers:</strong> ${ticketNumbers.join(', ')}</p>
      <p>Good luck! 🍀</p>
      <hr style="margin: 20px 0; border: none; border-top: 1px solid #e5e7eb;">
      <p style="font-size: 12px; color: #6b7280;">WinSphere - Win Amazing Prizes</p>
    </div>
  `,
  
  winnerAnnouncement: (userName: string, raffleName: string, prize: string, ticketNumber: string) => `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 40px; border-radius: 10px; color: white;">
      <h1 style="text-align: center; font-size: 36px; margin-bottom: 20px;">🎉 CONGRATULATIONS! 🎉</h1>
      <div style="background: white; color: #1f2937; padding: 30px; border-radius: 8px; margin: 20px 0;">
        <p style="font-size: 18px;">Hi <strong>${userName}</strong>,</p>
        <p style="font-size: 16px;">You are the <strong style="color: #10b981;">WINNER</strong> of:</p>
        <h2 style="color: #667eea; margin: 20px 0;">${raffleName}</h2>
        <p style="font-size: 18px; margin: 20px 0;"><strong>Prize:</strong> ${prize}</p>
        <p style="font-size: 14px; color: #6b7280;"><strong>Winning Ticket:</strong> ${ticketNumber}</p>
      </div>
      <p style="text-align: center; margin-top: 20px;">Our team will contact you within 24 hours for prize delivery details.</p>
      <p style="text-align: center; font-size: 12px; margin-top: 30px; opacity: 0.8;">WinSphere - Win Amazing Prizes</p>
    </div>
  `,
  
  quizPass: (userName: string, quizName: string, score: number, ticketNumber: string, raffleName: string) => `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #10b981;">🎓 Quiz Passed - Free Ticket Earned!</h2>
      <p>Hi ${userName},</p>
      <p>Congratulations! You passed the quiz with a score of <strong>${score}%</strong>!</p>
      <div style="background: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0;">
        <p><strong>Quiz:</strong> ${quizName}</p>
        <p><strong>Your Score:</strong> ${score}%</p>
        <p><strong>Free Ticket:</strong> ${ticketNumber}</p>
        <p><strong>Raffle:</strong> ${raffleName}</p>
      </div>
      <p>Good luck in the draw! 🍀</p>
      <hr style="margin: 20px 0; border: none; border-top: 1px solid #e5e7eb;">
      <p style="font-size: 12px; color: #6b7280;">WinSphere - Win Amazing Prizes</p>
    </div>
  `,
  
  referralEarning: (userName: string, amount: number, referredName: string) => `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #10b981;">💰 Referral Commission Earned!</h2>
      <p>Hi ${userName},</p>
      <p>Great news! You earned a commission from your referral.</p>
      <div style="background: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0;">
        <p><strong>Referred User:</strong> ${referredName}</p>
        <p><strong>Commission Earned:</strong> ₹${amount}</p>
      </div>
      <p>Keep sharing your referral link to earn more!</p>
      <hr style="margin: 20px 0; border: none; border-top: 1px solid #e5e7eb;">
      <p style="font-size: 12px; color: #6b7280;">WinSphere - Win Amazing Prizes</p>
    </div>
  `,
  
  drawReminder: (userName: string, raffleName: string, drawDate: string) => `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #f59e0b;">⏰ Draw Reminder</h2>
      <p>Hi ${userName},</p>
      <p>The draw for <strong>${raffleName}</strong> is happening on ${drawDate}.</p>
      <p>Make sure you have your tickets ready!</p>
      <hr style="margin: 20px 0; border: none; border-top: 1px solid #e5e7eb;">
      <p style="font-size: 12px; color: #6b7280;">WinSphere - Win Amazing Prizes</p>
    </div>
  `,
  
  passwordReset: (userName: string, resetLink: string) => `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #3b82f6;">🔐 Password Reset Request</h2>
      <p>Hi ${userName},</p>
      <p>Click the link below to reset your password:</p>
      <p><a href="${resetLink}" style="display: inline-block; background: #3b82f6; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 20px 0;">Reset Password</a></p>
      <p style="font-size: 14px; color: #6b7280;">This link expires in 1 hour.</p>
      <hr style="margin: 20px 0; border: none; border-top: 1px solid #e5e7eb;">
      <p style="font-size: 12px; color: #6b7280;">WinSphere - Win Amazing Prizes</p>
    </div>
  `,
  
  subscription: (email: string) => `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #10b981;">📬 Subscription Confirmed</h2>
      <p>Thank you for subscribing to WinSphere!</p>
      <p>You'll receive updates about new raffles and winners.</p>
      <hr style="margin: 20px 0; border: none; border-top: 1px solid #e5e7eb;">
      <p style="font-size: 12px; color: #6b7280;">WinSphere - Win Amazing Prizes</p>
    </div>
  `,
  
  payoutRequest: (userName: string, amount: number) => `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #10b981;">💸 Payout Request Received</h2>
      <p>Hi ${userName},</p>
      <p>Your payout request has been received and is being processed.</p>
      <div style="background: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0;">
        <p><strong>Amount:</strong> ₹${amount}</p>
        <p><strong>Status:</strong> Pending Review</p>
        <p><strong>Estimated Time:</strong> 3-5 business days</p>
      </div>
      <p>You'll receive another email once the payout is processed.</p>
      <hr style="margin: 20px 0; border: none; border-top: 1px solid #e5e7eb;">
      <p style="font-size: 12px; color: #6b7280;">WinSphere - Win Amazing Prizes</p>
    </div>
  `
}

export async function sendPasswordResetEmail(email: string, name: string, resetToken: string) {
  const resetLink = `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/reset-password?token=${resetToken}`
  await sendEmail(email, 'Reset Your Password', emailTemplates.passwordReset(name, resetLink))
}

export async function sendSubscriptionEmail(email: string) {
  await sendEmail(email, 'Welcome to WinSphere', emailTemplates.subscription(email))
}