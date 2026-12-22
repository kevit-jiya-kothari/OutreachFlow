import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';
import type { Transporter } from 'nodemailer';

@Injectable()
export class EmailService {
    private readonly transporter: Transporter;
    private readonly mailFrom: string;
    private readonly frontendUrl: string;

    constructor(private readonly configService: ConfigService) {
        this.transporter = nodemailer.createTransport({
            host: this.configService.getOrThrow<string>('SMTP_HOST'),
            port: this.configService.getOrThrow<number>('SMTP_PORT'),
            secure: this.configService.get<string>('SMTP_SECURE') === 'true',
            auth: {
                user: this.configService.getOrThrow<string>('SMTP_USER'),
                pass: this.configService.getOrThrow<string>('SMTP_PASS'),
            },
        });

        this.mailFrom = this.configService.getOrThrow<string>('MAIL_FROM');

        this.frontendUrl = this.configService.getOrThrow<string>('FRONTEND_URL');
    }

    async sendActivationEmail(email: string, name: string, token: string): Promise<void> {
        const activationLink = `${this.frontendUrl}/activate-account?token=${encodeURIComponent(token)}`;

        try {
            await this.transporter.sendMail({
                from: this.mailFrom,
                to: email,
                subject: 'Activate your OutreachFlow account',
                html: `
                    <h2>Welcome to OutreachFlow, ${name}!</h2>
                    <p>Your account has been created.</p>
                    <p>Click the button below to activate your account and set your password.</p>

                    <a href="${activationLink}"
                       style="padding: 12px 20px; background: #2563eb; color: white; text-decoration: none; border-radius: 5px;">
                        Activate Account
                    </a>

                    <p>If you did not expect this email, you can ignore it.</p>
                `,
            });
        } catch {
            throw new InternalServerErrorException('Unable to send activation email.');
        }
    }

    async verifyConnection(): Promise<boolean> {
        await this.transporter.verify();
        return true;
    }

    async sendPasswordResetEmail(email: string, name: string, token: string): Promise<void> {
        const resetLink = `${this.frontendUrl}/reset-password?token=${encodeURIComponent(token)}`;

        try {
            await this.transporter.sendMail({
                from: this.mailFrom,
                to: email,
                subject: 'Reset your OutreachFlow password',
                html: `
                <h2>Hello ${name},</h2>
                <p>We received a request to reset your OutreachFlow password.</p>

                <a href="${resetLink}"
                   style="padding: 12px 20px; background: #2563eb; color: white; text-decoration: none; border-radius: 5px;">
                    Reset Password
                </a>

                <p>This link expires in 15 minutes.</p>
                <p>If you did not request a password reset, ignore this email.</p>
            `,
            });
        } catch {
            throw new InternalServerErrorException('Unable to send password reset email.');
        }
    }
}
