import mongoose from 'mongoose'

const goalSchema = new mongoose.Schema(
    {
        user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
        text: { type: String, required: true },
    },
    { timestamps: true }
)

export const Goal = mongoose.model('Goal', goalSchema)
