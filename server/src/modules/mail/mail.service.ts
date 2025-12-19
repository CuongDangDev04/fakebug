import { Injectable } from '@nestjs/common';
import { Resend } from 'resend';

@Injectable()
export class MailService {
  private resend = new Resend(process.env.RESEND_API_KEY);

  async sendOtp(email: string, otp: string) {
    return this.resend.emails.send({
      from: process.env.MAIL_FROM!,
      to: email,
      subject: 'Mã OTP đặt lại mật khẩu',
      html: `
        <div style="font-family: Arial, sans-serif; line-height: 1.5;">
          <h2 style="color: #007bff;">Xin chào,</h2>
          <p>Bạn vừa yêu cầu đặt lại mật khẩu.</p>
          <p>Mã OTP của bạn là:</p>
          <div style="font-size: 24px; font-weight: bold; color: #ff0000;">
            ${otp}
          </div>
          <p>Mã OTP có hiệu lực <b>2 phút</b>.</p>
        </div>
      `,
    });
  }
}
