import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';

import { User, UserDocument } from './schemas/user.schema.js';

@Injectable()
export class UsersService {
    constructor(
        @InjectModel(User.name)
        private readonly userModel: Model<User>,
    ) {}

    async createUser(userData: Partial<User>): Promise<UserDocument> {
        const user = new this.userModel(userData);
        return user.save();
    }

    async findByEmail(email: string): Promise<UserDocument | null> {
        const normalizedEmail = email.trim().toLowerCase();

        return this.userModel.findOne({ email: normalizedEmail }).exec();
    }

    async findByEmailWithPassword(email: string): Promise<UserDocument | null> {
        const normalizedEmail = email.trim().toLowerCase();

        return this.userModel.findOne({ email: normalizedEmail }).select('+password').exec();
    }

    async findById(id: string | Types.ObjectId): Promise<UserDocument | null> {
        return this.userModel.findById(id).exec();
    }

    async findByEmailWithActivationDetails(email: string): Promise<UserDocument | null> {
        const normalizedEmail = email.trim().toLowerCase();

        return this.userModel
            .findOne({ email: normalizedEmail })
            .select('+activationTokenHash +activationTokenExpiresAt')
            .exec();
    }

    async updateUser(
        userId: Types.ObjectId,
        updateData: Partial<User>,
    ): Promise<UserDocument | null> {
        return this.userModel
            .findByIdAndUpdate(userId, updateData, {
                new: true,
                runValidators: true,
            })
            .exec();
    }

    async findByActivationTokenHash(tokenHash: string): Promise<UserDocument | null> {
        return this.userModel
            .findOne({ activationTokenHash: tokenHash })
            .select('+activationTokenHash +activationTokenExpiresAt')
            .exec();
    }

    async activateUser(
        userId: Types.ObjectId,
        hashedPassword: string,
    ): Promise<UserDocument | null> {
        return this.userModel
            .findByIdAndUpdate(
                userId,
                {
                    $set: {
                        password: hashedPassword,
                        isActive: true,
                        isEmailVerified: true,
                    },
                    $unset: {
                        activationTokenHash: 1,
                        activationTokenExpiresAt: 1,
                    },
                },
                {
                    new: true,
                    runValidators: true,
                },
            )
            .exec();
    }

    async findByPasswordResetTokenHash(tokenHash: string): Promise<UserDocument | null> {
        return this.userModel
            .findOne({ passwordResetTokenHash: tokenHash })
            .select('+passwordResetTokenHash +passwordResetTokenExpiresAt')
            .exec();
    }

    async resetUserPassword(
        userId: Types.ObjectId,
        hashedPassword: string,
    ): Promise<UserDocument | null> {
        return this.userModel
            .findByIdAndUpdate(
                userId,
                {
                    $set: {
                        password: hashedPassword,
                    },
                    $unset: {
                        passwordResetTokenHash: 1,
                        passwordResetTokenExpiresAt: 1,
                    },
                },
                {
                    new: true,
                    runValidators: true,
                },
            )
            .exec();
    }
}
