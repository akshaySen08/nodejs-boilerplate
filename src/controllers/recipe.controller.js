import { Recipe } from '../models/recipe.model.js'
import { AppError } from '../utils/AppError.js'

// every query includes the user, so nobody can reach another user's recipes
const ownedBy = (req) => ({ _id: req.params.id, user: req.user._id })

const found = (recipe) => {
    if (!recipe) throw new AppError(404, 'Recipe not found')
    return recipe
}

// GET /api/recipes
export const getRecipes = async (req, res) => {
    const recipes = await Recipe.find({ user: req.user._id }).sort({ createdAt: -1 })
    res.json({ success: true, data: recipes })
}

// GET /api/recipes/:id
export const getRecipe = async (req, res) => {
    res.json({ success: true, data: found(await Recipe.findOne(ownedBy(req))) })
}

// POST /api/recipes
export const createRecipe = async (req, res) => {
    const recipes = [req.body].flat().map((recipe) => ({ ...recipe, user: req.user._id }))
    const created = await Recipe.create(recipes)

    // respond in the same shape as the request: one object or a list
    const data = Array.isArray(req.body) ? created : created[0]
    res.status(201).json({ success: true, message: 'Recipe created', data })
}

// PATCH /api/recipes/:id
export const updateRecipe = async (req, res) => {
    const recipe = await Recipe.findOneAndUpdate(ownedBy(req), req.body, { returnDocument: 'after', runValidators: true })
    res.json({ success: true, message: 'Recipe updated', data: found(recipe) })
}

// DELETE /api/recipes/:id
export const deleteRecipe = async (req, res) => {
    found(await Recipe.findOneAndDelete(ownedBy(req)))
    res.json({ success: true, message: 'Recipe deleted' })
}
