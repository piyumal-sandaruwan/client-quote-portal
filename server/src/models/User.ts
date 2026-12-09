import { Schema, model } from 'mongoose';

export interface UserFields {
  email: string;
  passwordHash: string;
  role: 'admin';
}

const userSchema = new Schema<UserFields>(
  {
    email: { type: String, required: true, unique: true, trim: true, lowercase: true, index: true },
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: ['admin'], default: 'admin', required: true },
  },
  {
    timestamps: true,
    toJSON: {
      transform: (_document, result) => {
        const safeResult = { ...result } as Record<string, unknown>;
        delete safeResult.passwordHash;
        return safeResult;
      },
    },
  },
);

export const User = model<UserFields>('User', userSchema);
