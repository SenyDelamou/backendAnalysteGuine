import nodemailer from 'nodemailer'

// Create transporter (configure with your email service)
const createTransporter = () => {
  // For development, you can use Gmail or any SMTP service
  // For production, use a service like SendGrid, Mailgun, or AWS SES
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.SMTP_PORT || '587'),
    secure: false, // true for 465, false for other ports
    auth: {
      user: process.env.SMTP_USER || process.env.EMAIL_USER,
      pass: process.env.SMTP_PASS || process.env.EMAIL_PASSWORD
    }
  })
}

// Send coaching request notification email to mentor
export const sendCoachingRequestEmail = async (mentorEmail, mentorName, studentName, requestData) => {
  try {
    const transporter = createTransporter()
    
    const emailContent = {
      from: `"Data Analysts Guinée" <${process.env.EMAIL_FROM || process.env.SMTP_USER || 'noreply@dataanalysts.gn'}>`,
      to: mentorEmail,
      subject: `Nouvelle demande de coaching de ${studentName}`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <style>
            body {
              font-family: Arial, sans-serif;
              line-height: 1.6;
              color: #333;
              max-width: 600px;
              margin: 0 auto;
              padding: 20px;
            }
            .header {
              background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
              color: white;
              padding: 30px;
              text-align: center;
              border-radius: 10px 10px 0 0;
            }
            .content {
              background: #f9fafb;
              padding: 30px;
              border-radius: 0 0 10px 10px;
            }
            .button {
              display: inline-block;
              background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
              color: white;
              padding: 12px 30px;
              text-decoration: none;
              border-radius: 8px;
              margin: 20px 0;
              font-weight: 600;
            }
            .info-box {
              background: white;
              padding: 20px;
              border-radius: 8px;
              margin: 20px 0;
              border-left: 4px solid #667eea;
            }
            .footer {
              text-align: center;
              margin-top: 30px;
              color: #666;
              font-size: 12px;
            }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>📚 Nouvelle demande de coaching</h1>
          </div>
          <div class="content">
            <p>Bonjour <strong>${mentorName}</strong>,</p>
            
            <p>Vous avez reçu une nouvelle demande de coaching de la part de <strong>${studentName}</strong>.</p>
            
            <div class="info-box">
              <h3>Détails de la demande :</h3>
              ${requestData.message ? `<p><strong>Message :</strong><br>${requestData.message}</p>` : ''}
              ${requestData.objectives ? `<p><strong>Objectifs :</strong><br>${requestData.objectives}</p>` : ''}
              ${requestData.preferredTime ? `<p><strong>Horaire préféré :</strong> ${requestData.preferredTime}</p>` : ''}
              ${requestData.duration ? `<p><strong>Durée souhaitée :</strong> ${requestData.duration}</p>` : ''}
            </div>
            
            <p>Connectez-vous à la plateforme pour accepter ou refuser cette demande.</p>
            
            <a href="${process.env.FRONTEND_URL || 'http://localhost:5173'}/coaching" class="button">
              Voir la demande
            </a>
            
            <p>Cordialement,<br>L'équipe Data Analysts Guinée</p>
          </div>
          <div class="footer">
            <p>Cet email a été envoyé automatiquement. Merci de ne pas y répondre.</p>
          </div>
        </body>
        </html>
      `,
      text: `
        Nouvelle demande de coaching
        
        Bonjour ${mentorName},
        
        Vous avez reçu une nouvelle demande de coaching de la part de ${studentName}.
        
        Détails de la demande :
        ${requestData.message ? `Message : ${requestData.message}` : ''}
        ${requestData.objectives ? `Objectifs : ${requestData.objectives}` : ''}
        ${requestData.preferredTime ? `Horaire préféré : ${requestData.preferredTime}` : ''}
        ${requestData.duration ? `Durée souhaitée : ${requestData.duration}` : ''}
        
        Connectez-vous à la plateforme pour accepter ou refuser cette demande.
        ${process.env.FRONTEND_URL || 'http://localhost:5173'}/coaching
        
        Cordialement,
        L'équipe Data Analysts Guinée
      `
    }

    const info = await transporter.sendMail(emailContent)
    console.log('✅ Email sent to mentor:', mentorEmail, info.messageId)
    return { success: true, messageId: info.messageId }
  } catch (error) {
    console.error('❌ Error sending email:', error)
    // Don't throw error, just log it so the request can still be created
    return { success: false, error: error.message }
  }
}

// Send notification when coaching request is accepted
export const sendCoachingAcceptedEmail = async (studentEmail, studentName, mentorName) => {
  try {
    const transporter = createTransporter()
    
    const emailContent = {
      from: `"Data Analysts Guinée" <${process.env.EMAIL_FROM || process.env.SMTP_USER || 'noreply@dataanalysts.gn'}>`,
      to: studentEmail,
      subject: `Votre demande de coaching a été acceptée !`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <style>
            body {
              font-family: Arial, sans-serif;
              line-height: 1.6;
              color: #333;
              max-width: 600px;
              margin: 0 auto;
              padding: 20px;
            }
            .header {
              background: linear-gradient(135deg, #10b981 0%, #059669 100%);
              color: white;
              padding: 30px;
              text-align: center;
              border-radius: 10px 10px 0 0;
            }
            .content {
              background: #f9fafb;
              padding: 30px;
              border-radius: 0 0 10px 10px;
            }
            .button {
              display: inline-block;
              background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
              color: white;
              padding: 12px 30px;
              text-decoration: none;
              border-radius: 8px;
              margin: 20px 0;
              font-weight: 600;
            }
            .footer {
              text-align: center;
              margin-top: 30px;
              color: #666;
              font-size: 12px;
            }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>✅ Demande acceptée !</h1>
          </div>
          <div class="content">
            <p>Bonjour <strong>${studentName}</strong>,</p>
            
            <p>Excellente nouvelle ! Votre demande de coaching a été acceptée par <strong>${mentorName}</strong>.</p>
            
            <p>Vous pouvez maintenant commencer à communiquer avec votre mentor via la plateforme.</p>
            
            <a href="${process.env.FRONTEND_URL || 'http://localhost:5173'}/coaching" class="button">
              Ouvrir la conversation
            </a>
            
            <p>Cordialement,<br>L'équipe Data Analysts Guinée</p>
          </div>
          <div class="footer">
            <p>Cet email a été envoyé automatiquement. Merci de ne pas y répondre.</p>
          </div>
        </body>
        </html>
      `
    }

    const info = await transporter.sendMail(emailContent)
    console.log('✅ Email sent to student:', studentEmail, info.messageId)
    return { success: true, messageId: info.messageId }
  } catch (error) {
    console.error('❌ Error sending email:', error)
    return { success: false, error: error.message }
  }
}

