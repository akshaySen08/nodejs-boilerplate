const express = require('express')
const { getRecipe, setRecipe, updateRecipe, deleteRecipe } = require('../controllers/recipe.controller')
const protect = require('../middleware/protectMiddleware')
const router = express.Router()

router.route('/').get(protect, getRecipe).put(protect, setRecipe)

router.route('/:id').delete(protect, deleteRecipe).put(protect, updateRecipe)


module.exports = router

