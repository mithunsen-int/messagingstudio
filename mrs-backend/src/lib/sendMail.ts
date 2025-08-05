import nodemailer from 'nodemailer';

export interface SendMailOptions {
  to: string;
  subject: string;
  html: string;
  from?: string;
}

export async function sendMail({ to, subject, html, from }: SendMailOptions): Promise<void> {
  const transporter = nodemailer.createTransport({
    host: process.env.EMAIL_SMTP_HOST,
    port: Number(process.env.EMAIL_SMTP_PORT) || 587,
    auth: {
      user: process.env.EMAIL_SMTP_USER,
      pass: process.env.EMAIL_SMTP_PASS,
    },
  });

  await transporter.sendMail({
    from: from ?? `${process.env.EMAIL_SMTP_FROM_NAME ?? 'MessagingStudio'} <${process.env.EMAIL_SMTP_FROM}>`,
    to,
    subject,
    html,
  });
}
