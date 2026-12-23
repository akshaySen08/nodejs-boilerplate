

const mongoose = require('mongoose')

const RecipeSchema = mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: 'Users'
    },
    description: {
        type: String,
        required: [true, "Description is required"],
    },
    imagePath: {
        type: String,
        required: [true, "Image Path is required"],
    },
    ingredients: [
        {
            name: {
                type: String,
                required: [true, "Ingredient's name is required"],
            },
            amount: {
                type: Number,
                required: [true, "Ingredient's amount is required"],
            }
        }
    ]
}, {
    timestamps: true
})

module.exports = mongoose.model("Recipe", RecipeSchema)
