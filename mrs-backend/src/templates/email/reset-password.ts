export function resetPasswordTemplate(resetUrl: string) {
  const logoBase = process.env.FRONTEND_DOMAIN ?? 'https://messagingstudio.com';
  const logoUrl = `${logoBase}/messagingstudio-logo.png`;
  return `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <div style="text-align:center; margin-bottom: 24px;">
        <img src='${logoUrl}' alt="MessagingStudio Logo" style="height:48px; margin-bottom: 8px;"/>
      </div>
      <h2 style="text-align:center;">Password Reset Request</h2>
      <p style="text-align:center;">You requested a password reset. Click the button below to reset your password:</p>
      <div style="text-align:center; margin: 32px 0;">
        <a href="${resetUrl}" style="display:inline-block;padding:14px 32px;background:#000;color:#fff;text-decoration:none;border-radius:6px;font-weight:600;font-size:16px;font-family:inherit;">Reset Password</a>
      </div>
      <p style="text-align:center; color:#888;font-size:13px;">If the button does not work, please copy and paste the following link into your browser:</p>
      <p style="text-align:center; word-break:break-all; color:#333; font-size:13px;">${resetUrl}</p>
      <p style="color:#888;font-size:12px;text-align:center;">This link will expire in 15 minutes. If you did not request this, you can ignore this email.</p>
    </div>
  `;
}
