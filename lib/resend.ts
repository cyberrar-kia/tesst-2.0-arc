import { Resend } from "resend";

// Rule 4: init inside functions, never at module level
function getResend() {
  return new Resend(process.env.RESEND_API_KEY);
}
const FROM = () => process.env.RESEND_FROM_EMAIL!;
const APP_URL = () => process.env.NEXT_PUBLIC_APP_URL;

export async function sendApprovalEmail(to: string, name: string) {
  await getResend().emails.send({
    from: FROM(),
    to,
    subject: "You're in! Here's how to log in",
    html: `
      <div style="font-family:sans-serif;max-width:480px;margin:0 auto;background:#080810;color:#F0EEF8;padding:40px;border-radius:16px;">
        <h2 style="color:#A598FF;font-size:24px;margin-bottom:16px;">Welcome, ${name}! 🎉</h2>
        <p style="color:#8B87A8;line-height:1.6;">Your JOSHUA-AI account has been approved. You now have full access to the course.</p>
        <a href="${APP_URL()}/login" style="display:inline-block;margin-top:24px;background:#7C6EF0;color:#fff;padding:14px 28px;border-radius:10px;text-decoration:none;font-weight:600;">
          Access Your Course →
        </a>
        <p style="color:#4A4668;font-size:12px;margin-top:32px;">JOSHUA-AI · ovbiageleotaigbe@gmail.com</p>
      </div>
    `,
  });
}

export async function sendRejectionEmail(to: string, name: string) {
  await getResend().emails.send({
    from: FROM(),
    to,
    subject: "Update on your JOSHUA-AI application",
    html: `
      <div style="font-family:sans-serif;max-width:480px;margin:0 auto;background:#080810;color:#F0EEF8;padding:40px;border-radius:16px;">
        <h2 style="color:#F0EEF8;font-size:24px;margin-bottom:16px;">Hi ${name},</h2>
        <p style="color:#8B87A8;line-height:1.6;">Unfortunately your application was not approved at this time. Please contact support if you have any questions.</p>
        <p style="color:#4A4668;font-size:12px;margin-top:32px;">JOSHUA-AI · ovbiageleotaigbe@gmail.com</p>
      </div>
    `,
  });
}

export async function sendPaymentConfirmationEmail(to: string, name: string) {
  await getResend().emails.send({
    from: FROM(),
    to,
    subject: "Payment confirmed — welcome to JOSHUA-AI!",
    html: `
      <div style="font-family:sans-serif;max-width:480px;margin:0 auto;background:#080810;color:#F0EEF8;padding:40px;border-radius:16px;">
        <h2 style="color:#A598FF;font-size:24px;margin-bottom:16px;">Payment Confirmed! 🎉</h2>
        <p style="color:#8B87A8;line-height:1.6;">Hi ${name}, your payment has been received and your JOSHUA-AI account is now active.</p>
        <a href="${APP_URL()}/login" style="display:inline-block;margin-top:24px;background:#7C6EF0;color:#fff;padding:14px 28px;border-radius:10px;text-decoration:none;font-weight:600;">
          Start Learning →
        </a>
        <p style="color:#4A4668;font-size:12px;margin-top:32px;">JOSHUA-AI · ovbiageleotaigbe@gmail.com</p>
      </div>
    `,
  });
}

export async function sendNewStudentNotification(
  studentName: string,
  studentEmail: string
) {
  await getResend().emails.send({
    from: FROM(),
    to: FROM(),
    subject: `New student registered — ${studentName}`,
    html: `
      <div style="font-family:sans-serif;max-width:480px;margin:0 auto;background:#080810;color:#F0EEF8;padding:40px;border-radius:16px;">
        <h2 style="color:#A598FF;font-size:24px;margin-bottom:16px;">New Student 👤</h2>
        <p style="color:#8B87A8;"><strong style="color:#F0EEF8;">Name:</strong> ${studentName}</p>
        <p style="color:#8B87A8;margin-top:8px;"><strong style="color:#F0EEF8;">Email:</strong> ${studentEmail}</p>
        <a href="${APP_URL()}/creator/students" style="display:inline-block;margin-top:24px;background:#7C6EF0;color:#fff;padding:14px 28px;border-radius:10px;text-decoration:none;font-weight:600;">
          Review Student →
        </a>
      </div>
    `,
  });
}
