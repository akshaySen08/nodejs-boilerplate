const asyncHandler = require('express-async-handler')
const RecipeSchema = require('../models/recipe.model')

// @desc        Get recipes
// @route       GET api/recipes
// @acess       Private
const getRecipe = asyncHandler(async (req, res) => {
    const recipes = await RecipeSchema.find({ user: req.user.id });
    return res.status(200).json(recipes)
})

// @desc        Set recipe
// @route       POST api/recipes
// @acess       Private
const setRecipe = asyncHandler(async (req, res) => {

    // accepts a single recipe or an array of recipes
    const recipes = [].concat(req.body).map(recipe => ({ ...recipe, user: req.user.id }))

    await RecipeSchema.create(recipes)

    return res.status(200).json({ message: "Recipe is created" })
})


// @desc        Update recipe
// @route       PUT api/recipes/:id
// @acess       Private
const updateRecipe = asyncHandler(async (req, res) => {
    const recipe = await RecipeSchema.findById(req.params.id);

    if (!recipe) {
        res.status(400)
        throw new Error("Recipe not found")
    }

    // make sure the logged in user matches the recipe user
    if (String(recipe.user) !== req.user.id) {
        res.status(401)

        throw new Error("User not authorised")
    }

    const updatedRecipe = await RecipeSchema.findByIdAndUpdate(req.params.id, { ...req.body, user: req.user.id }, { new: true, runValidators: true });

    return res.status(200).json({ message: `Recipe is updated id is: ${req.params.id}`, recipe: updatedRecipe })
})

// @desc        Set recipe
// @route       DELETE api/recipes/:id
// @acess       Private
const deleteRecipe = asyncHandler(async (req, res) => {
    const recipe = await RecipeSchema.findById(req.params.id);

    if (!recipe) {
        res.status(400)
        throw new Error("Recipe not found")
    }

    // make sure the logged in user matches the recipe user
    if (String(recipe.user) !== req.user.id) {
        res.status(401)

        throw new Error("User not authorised")
    }

    await recipe.deleteOne()

    return res.status(200).json({ message: `Recipe is deleted id is: ${req.params.id}` })
})


module.exports = {
    getRecipe,
    setRecipe,
    deleteRecipe,
    updateRecipe
}