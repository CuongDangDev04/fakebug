import { MailerOptions } from '@nestjs-modules/mailer';
import { config } from 'dotenv';
config();

export const mailConfig: MailerOptions = {
  transport: {
    host: 'smtp.gmail.com',
    port: 587,
    secure: false, // TLS
    auth: {
      user: process.env.MAIL_USER,
      pass: process.env.MAIL_PASS, 
    },
  },
  defaults: {
    from: '"FAKEBUG" <no-reply@gmail.com>',
  },
};
