import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcrypt';

import { User, UserSchema } from '../../users/schemas/user.schema.js';

const seedAdmin = async (): Promise<void> => {
    const mongoUri = process.env.MONGODB_URI;

    const name = process.env.SUPER_ADMIN_NAME;
    const email = process.env.SUPER_ADMIN_EMAIL?.toLowerCase().trim();
    const password = process.env.SUPER_ADMIN_PASSWORD;

    if (!mongoUri || !name || !email || !password) {
        throw new Error('Missing required environment variables.');
    }

    await mongoose.connect(mongoUri);

    const UserModel = mongoose.models[User.name] ?? mongoose.model(User.name, UserSchema);

    const existingAdmin = await UserModel.findOne({
        isSuperAdmin: true,
    });

    if (existingAdmin) {
        console.log('Super Admin already exists. No new account created.');
        return;
    }

    const existingUser = await UserModel.findOne({ email });

    if (existingUser) {
        throw new Error(
            'This email already belongs to an existing user. Use a different admin email.',
        );
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    await UserModel.create({
        name,
        email,
        password: hashedPassword,
        isSuperAdmin: true,
        isActive: true,
        isEmailVerified: true,
    });

    console.log('Super Admin created successfully.');
};

seedAdmin()
    .catch((error: unknown) => {
        console.error('Super Admin seed failed:', error);
        process.exitCode = 1;
    })
    .finally(async () => {
        await mongoose.disconnect();
    });
