import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type UserDocument = HydratedDocument<User>;

@Schema({ timestamps: true })
export class User {
    @Prop({ type: String, required: true, trim: true })
    name: string;

    @Prop({
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true,
    })
    email: string;

    @Prop({ type: String, required: false, select: false })
    password?: string;

    @Prop({ type: Boolean, default: false })
    isSuperAdmin: boolean;

    @Prop({ type: Boolean, default: false })
    isActive: boolean;

    @Prop({ type: Boolean, default: false })
    isEmailVerified: boolean;

    @Prop({ type: String, select: false })
    activationTokenHash?: string;

    @Prop({ type: Date, select: false })
    activationTokenExpiresAt?: Date;

    @Prop({ type: String, select: false })
    passwordResetTokenHash?: string;

    @Prop({ type: Date, select: false })
    passwordResetTokenExpiresAt?: Date;
}

export const UserSchema = SchemaFactory.createForClass(User);
