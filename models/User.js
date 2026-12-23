
import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true,
        minlength: 2
    },
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },
    passwordHash: {
        type: String,
        required: true,
        select: false
    },
    isVerified: {
        type: Boolean,
        default: false
    },
    otpHash: {
        type: String,
        select: false
    },
    otpExpiresAt: {
        type: Date,
        select: false
    },
    otpAttempts: {
        type: Number,
        default: 0,
        select: false
    },
    otpLastSentAt: {
    type: Date,
    select: false
},
role: {
    type: String,
    enum: ["user", "admin"],
    default: "user"
}
}, {
    timestamps: true
});

export const User = mongoose.model("User", userSchema);
