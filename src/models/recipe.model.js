import mongoose from 'mongoose'

const recipeSchema = new mongoose.Schema(
    {
        user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
        description: { type: String, required: true },
        imagePath: { type: String, required: true },
        ingredients: [
            {
                name: { type: String, required: true },
                amount: { type: Number, required: true },
            },
        ],
    },
    { timestamps: true }
)

export const Recipe = mongoose.model('Recipe', recipeSchema)
