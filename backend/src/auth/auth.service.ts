import {
    Injectable,
    UnauthorizedException,
    ForbiddenException,
    BadRequestException,
} from '@nestjs/common';
import { UsersService } from '../users/users.service.js';
import { LoginDto } from './dto/login.dto.js';
import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';
import { createHash } from 'crypto';
import { randomBytes } from 'crypto';
import { EmailService } from '../email/email.service.js';

@Injectable()
export class AuthService {
    constructor(
        private readonly usersService: UsersService,
        private readonly jwtService: JwtService,
        private readonly emailService: EmailService,
    ) {}

    async login(loginDto: LoginDto) {
        const email = loginDto.email.trim().toLowerCase();
        const { password } = loginDto;

        const startTime = Date.now();

        const user = await this.usersService.findByEmailWithPassword(email);

        console.log('MongoDB lookup:', Date.now() - startTime, 'ms');

        if (!user || !user.password) {
            throw new UnauthorizedException('Invalid email or password');
        }

        const bcryptStart = Date.now();

        const isPasswordValid = await bcrypt.compare(password, user.password);

        console.log('Bcrypt comparison:', Date.now() - bcryptStart, 'ms');

        if (!isPasswordValid) {
            throw new UnauthorizedException('Invalid email or password');
        }

        if (!user.isActive || !user.isEmailVerified) {
            throw new ForbiddenException('Please activate your account before logging in.');
        }

        const payload = {
            sub: user._id.toString(),
            email: user.email,
        };

        const accessToken = await this.jwtService.signAsync(payload);

        console.log('Total login time:', Date.now() - startTime, 'ms');

        return {
            message: 'Login successful',
            access_token: accessToken,
            user: {
                id: user._id.toString(),
                name: user.name,
                email: user.email,
                isSuperAdmin: user.isSuperAdmin,
            },
        };
    }
    async activateAccount(token: string, password: string): Promise<{ message: string }> {
        const tokenHash = createHash('sha256').update(token).digest('hex');

        const user = await this.usersService.findByActivationTokenHash(tokenHash);

        if (!user) {
            throw new BadRequestException('Invalid or already used activation link');
        }

        if (
            !user.activationTokenExpiresAt ||
            user.activationTokenExpiresAt.getTime() <= Date.now()
        ) {
            throw new BadRequestException('Activation link has expired');
        }

        if (user.isActive || user.isEmailVerified) {
            throw new BadRequestException('Account is already activated');
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        const activatedUser = await this.usersService.activateUser(user._id, hashedPassword);

        if (!activatedUser) {
            throw new BadRequestException('Unable to activate account');
        }

        return {
            message: 'Account activated successfully. You can now log in.',
        };
    }
    async forgotPassword(email: string): Promise<{ message: string }> {
        const normalizedEmail = email.trim().toLowerCase();

        const user = await this.usersService.findByEmail(normalizedEmail);

        if (user) {
            const token = randomBytes(32).toString('hex');

            const tokenHash = createHash('sha256').update(token).digest('hex');

            const expiresAt = new Date(Date.now() + 15 * 60 * 1000);

            await this.usersService.updateUser(user._id, {
                passwordResetTokenHash: tokenHash,
                passwordResetTokenExpiresAt: expiresAt,
            });

            await this.emailService.sendPasswordResetEmail(user.email, user.name, token);
        }

        return {
            message: 'We have send reset password link to your registered email',
        };
    }

    async resetPassword(token: string, password: string): Promise<{ message: string }> {
        const tokenHash = createHash('sha256').update(token).digest('hex');

        const user = await this.usersService.findByPasswordResetTokenHash(tokenHash);

        if (
            !user ||
            !user.passwordResetTokenExpiresAt ||
            user.passwordResetTokenExpiresAt.getTime() <= Date.now()
        ) {
            throw new BadRequestException('Invalid or expired password reset link.');
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        await this.usersService.resetUserPassword(user._id, hashedPassword);

        return {
            message: 'Password reset successfully. You can now log in.',
        };
    }
}
