// Service: Custom ultra-light Resend email integration using native fetch
import { formatCurrency } from './utils/format'

interface SendEmailParams {
  to: string | string[]
  subject: string
  html: string
}

const FROM_EMAIL = 'Rifas Softnext <rifas@softnext.cl>'
const RESEND_API_KEY = process.env.RESEND_API_KEY

/**
 * Sends a transactional email using Resend API with native fetch
 */
export async function sendEmail({ to, subject, html }: SendEmailParams) {
  if (!RESEND_API_KEY) {
    console.warn('[EMAIL SENDER] RESEND_API_KEY no está configurado. El correo se registrará en consola.')
    console.log(`[EMAIL DEV LOG]
Para: ${Array.isArray(to) ? to.join(', ') : to}
Asunto: ${subject}
Cuerpo:
${html}
--------------------------------------------------`)
    return { id: 'dev-mode-id', success: true }
  }

  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${RESEND_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: FROM_EMAIL,
      to,
      subject,
      html,
    }),
  })

  if (!response.ok) {
    const errData = await response.json().catch(() => ({}))
    console.error('[EMAIL ERROR] Error enviando correo vía Resend:', errData)
    throw new Error(errData.message || 'Error enviando correo transaccional')
  }

  return response.json()
}

/**
 * Styled HTML layout wrapper for email consistency
 */
function getEmailLayout(title: string, contentHtml: string): string {
  return `
    <!DOCTYPE html>
    <html lang="es">
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>${title}</title>
      <style>
        body {
          font-family: 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
          background-color: #f9fafb;
          color: #1f2937;
          margin: 0;
          padding: 0;
        }
        .container {
          max-width: 600px;
          margin: 40px auto;
          background-color: #ffffff;
          border-radius: 16px;
          overflow: hidden;
          box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
          border: 1px border #e5e7eb;
        }
        .header {
          background: linear-gradient(135deg, #4f46e5 0%, #d946ef 100%);
          padding: 32px 24px;
          text-align: center;
        }
        .header h1 {
          color: #ffffff;
          margin: 0;
          font-size: 24px;
          font-weight: 700;
          letter-spacing: -0.5px;
        }
        .content {
          padding: 32px 24px;
        }
        .footer {
          background-color: #f3f4f6;
          padding: 24px;
          text-align: center;
          font-size: 12px;
          color: #6b7280;
          border-top: 1px solid #e5e7eb;
        }
        .btn {
          display: inline-block;
          background-color: #4f46e5;
          color: #ffffff !important;
          text-decoration: none;
          padding: 12px 28px;
          font-weight: 600;
          border-radius: 8px;
          margin: 16px 0;
          text-align: center;
        }
        .card {
          background-color: #f8fafc;
          border: 1px solid #e2e8f0;
          border-radius: 12px;
          padding: 20px;
          margin: 20px 0;
        }
        .otp-box {
          font-size: 32px;
          font-weight: 800;
          letter-spacing: 6px;
          color: #4f46e5;
          background-color: #e0e7ff;
          border: 2px dashed #818cf8;
          padding: 16px;
          border-radius: 12px;
          text-align: center;
          margin: 24px 0;
        }
        .highlight {
          color: #4f46e5;
          font-weight: 600;
        }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>${title}</h1>
        </div>
        <div class="content">
          ${contentHtml}
        </div>
        <div class="footer">
          <p>© ${new Date().getFullYear()} Rifas Softnext. Todos los derechos reservados.</p>
          <p>Este es un correo automático, por favor no respondas a este mensaje.</p>
        </div>
      </div>
    </body>
    </html>
  `
}

/**
 * 1. Sends Purchase OTP Verification code
 */
export async function sendPurchaseVerificationOtp(
  to: string,
  nombre: string,
  codigo: string,
  numeros: number[]
) {
  const subject = `Código de verificación de compra: ${codigo}`
  const html = getEmailLayout(
    'Valida tu compra de números',
    `
      <p>Hola <strong>${nombre}</strong>,</p>
      <p>Estás a un paso de reservar tus números para la rifa. Para garantizar la validez de tu correo e iniciar tu reserva, ingresa el siguiente código de confirmación de un solo uso (OTP) en el portal de compra:</p>
      
      <div class="otp-box">${codigo}</div>
      
      <div class="card">
        <h3 style="margin-top: 0; color: #1e293b;">Resumen de Pre-reserva</h3>
        <p><strong>Números seleccionados:</strong> ${numeros.map(n => `#${n}`).join(', ')}</p>
        <p><strong>Cantidad total:</strong> ${numeros.length} número(s)</p>
      </div>

      <p style="font-size: 13px; color: #dc2626;"><strong>Importante:</strong> Este código expira en 15 minutos y es válido únicamente para confirmar esta reserva.</p>
      <p>Si tú no solicitaste este código, puedes ignorar este correo de forma segura.</p>
    `
  )

  return sendEmail({ to, subject, html })
}

/**
 * 2. Sends Purchase Confirmation & Bank instructions (for pending transfers)
 */
export async function sendPurchaseConfirmation(
  to: string,
  nombre: string,
  numeros: number[],
  montoTotal: number,
  rifaTitle: string,
  metodoPago?: string
) {
  const subject = `Reserva recibida - Rifa: ${rifaTitle}`
  const html = getEmailLayout(
    '¡Tus números han sido reservados!',
    `
      <p>Hola <strong>${nombre}</strong>,</p>
      <p>Hemos recibido con éxito tu reserva de números para la rifa <strong>"${rifaTitle}"</strong>. Tus números estarán reservados durante un plazo de <strong>15 minutos</strong> para que realices tu pago mediante transferencia y subas el comprobante.</p>
      
      <div class="card" style="border-left: 4px solid #f59e0b;">
        <h3 style="margin-top: 0; color: #d97706;">Resumen de Reserva</h3>
        <p><strong>Números Reservados:</strong> ${numeros.map(n => `#${n}`).join(', ')}</p>
        <p><strong>Total a Pagar:</strong> <span style="font-size: 18px; font-weight: 700; color: #4f46e5;">${formatCurrency(montoTotal)}</span></p>
        <p><strong>Método Seleccionado:</strong> Transferencia Bancaria</p>
      </div>

      <div class="card" style="background-color: #f0fdf4; border: 1px solid #bbf7d0;">
        <h3 style="margin-top: 0; color: #15803d; font-size: 16px;">Datos para Transferencia Bancaria</h3>
        <p><strong>Banco:</strong> Banco de Chile</p>
        <p><strong>Tipo de Cuenta:</strong> Cuenta Corriente</p>
        <p><strong>Número de Cuenta:</strong> 12-345-67890-12</p>
        <p><strong>Rut:</strong> 77.777.777-7</p>
        <p><strong>Nombre del Destinatario:</strong> Softnext SpA</p>
        <p><strong>Correo de confirmación:</strong> pagos@softnext.cl</p>
        <p style="margin-bottom: 0;"><strong>Asunto/Glosa:</strong> Reserva Rifa - ${nombre}</p>
      </div>

      <p>Una vez realizada la transferencia, ingresa a tu perfil o panel en la aplicación para subir tu comprobante de transferencia bancaria y así un administrador validará tu pago de inmediato.</p>
      <p>¡Muchas gracias por participar y mucha suerte!</p>
    `
  )

  return sendEmail({ to, subject, html })
}

/**
 * 3. Sends Payment Confirmed notification (for Cash, Gateway or approved transfers)
 */
export async function sendPaymentConfirmation(
  to: string,
  nombre: string,
  numeros: number[],
  rifaTitle: string,
  montoTotal?: number,
  metodoPago?: string
) {
  const subject = `Compra confirmada con éxito - Rifa: ${rifaTitle}`
  
  let metodoFormat = 'No especificado'
  if (metodoPago) {
    if (metodoPago.toLowerCase() === 'efectivo') metodoFormat = 'Efectivo'
    else if (metodoPago.toLowerCase() === 'transferencia') metodoFormat = 'Transferencia Bancaria'
    else if (metodoPago.toLowerCase() === 'mercadopago' || metodoPago.toLowerCase() === 'pasarela') metodoFormat = 'Pasarela de Pago Online'
    else metodoFormat = metodoPago
  }

  const html = getEmailLayout(
    '¡Tu compra ha sido confirmada!',
    `
      <p>Hola <strong>${nombre}</strong>,</p>
      <p>¡Excelentes noticias! Tu compra correspondiente a la rifa <strong>"${rifaTitle}"</strong> ha sido procesada y confirmada exitosamente.</p>
      
      <div class="card" style="border-left: 4px solid #10b981; background-color: #f0fdf4;">
        <h3 style="margin-top: 0; color: #047857;">Detalles de la compra</h3>
        <p><strong>Números oficiales:</strong> ${numeros.map(n => `#${n}`).join(', ')}</p>
        ${montoTotal ? `<p><strong>Total Pagado:</strong> <span style="color: #4f46e5; font-weight: bold;">${formatCurrency(montoTotal)}</span></p>` : ''}
        ${metodoPago ? `<p><strong>Método de pago:</strong> ${metodoFormat}</p>` : ''}
        <p><strong>Estado:</strong> Confirmado (Pagado)</p>
      </div>

      <p>Tus números ya se encuentran registrados de manera oficial para participar en el sorteo. Podrás ver tus comprobantes directamente en tu perfil.</p>
      <p>¡Te deseamos el mayor de los éxitos en este sorteo!</p>
    `
  )

  return sendEmail({ to, subject, html })
}

/**
 * 4. Sends Sorteo Winner notification
 */
export async function sendSorteoWinners(
  to: string,
  nombre: string,
  rifaTitle: string,
  numeroGanador: number,
  premio: string
) {
  const subject = `Resultados del Sorteo - Rifa: ${rifaTitle}`
  const html = getEmailLayout(
    '¡Se ha realizado el sorteo oficial!',
    `
      <p>Hola <strong>${nombre}</strong>,</p>
      <p>Te informamos que se ha realizado con éxito el sorteo de la rifa <strong>"${rifaTitle}"</strong>.</p>
      
      <div class="card" style="background-color: #fef3c7; border: 1px solid #fcd34d; text-align: center; padding: 30px 20px;">
        <h2 style="margin: 0 0 10px 0; color: #b45309; font-size: 28px;">🏆 Número Ganador: #${numeroGanador}</h2>
        <p style="font-size: 18px; font-weight: 600; color: #1e293b; margin: 0;">Premio: ${premio}</p>
      </div>

      <p>Queremos agradecer enormemente tu participación y colaboración. Si eres el afortunado ganador del número anterior, el organizador se pondrá en contacto contigo a la brevedad para coordinar la entrega de tu premio.</p>
      <p>¡Gracias por confiar en Rifas Softnext y nos vemos en una próxima oportunidad!</p>
    `
  )

  return sendEmail({ to, subject, html })
}

/**
 * 5. Sends Guest / Welcome confirmation email
 */
export async function sendWelcomeEmail(to: string, nombre: string) {
  const subject = '¡Bienvenido a Rifas Softnext!'
  const html = getEmailLayout(
    '¡Bienvenido a bordo!',
    `
      <p>Hola <strong>${nombre}</strong>,</p>
      <p>Te damos una afectuosa bienvenida a **Rifas Softnext**, la plataforma premium líder en rifas y sorteos online en Chile.</p>
      
      <div class="card">
        <h3 style="margin-top: 0; color: #1e293b;">¿Qué puedes hacer ahora?</h3>
        <ul style="padding-left: 20px; color: #475569;">
          <li>Explorar sorteos activos en nuestra Landing Page.</li>
          <li>Comprar y reservar tus números con confirmación OTP instantánea.</li>
          <li>Organizar tus propias rifas y sorteos transparentes.</li>
        </ul>
      </div>

      <p>Si deseas configurar la validación nativa de tu cuenta, recuerda confirmar tu correo haciendo clic en el enlace enviado por el sistema de autenticación.</p>
      <p>¡Mucha suerte en tus sorteos y bienvenido!</p>
    `
  )

  return sendEmail({ to, subject, html })
}
