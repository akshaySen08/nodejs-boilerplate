import { Goal } from '../models/goal.model.js'
import { AppError } from '../utils/AppError.js'

// every query includes the user, so nobody can reach another user's goals
const ownedBy = (req) => ({ _id: req.params.id, user: req.user._id })

const found = (goal) => {
    if (!goal) throw new AppError(404, 'Goal not found')
    return goal
}

// GET /api/goals
export const getGoals = async (req, res) => {
    const goals = await Goal.find({ user: req.user._id }).sort({ createdAt: -1 })
    res.json({ success: true, data: goals })
}

// GET /api/goals/:id
export const getGoal = async (req, res) => {
    res.json({ success: true, data: found(await Goal.findOne(ownedBy(req))) })
}

// POST /api/goals
export const createGoal = async (req, res) => {
    const goal = await Goal.create({ ...req.body, user: req.user._id })
    res.status(201).json({ success: true, message: 'Goal created', data: goal })
}

// PATCH /api/goals/:id
export const updateGoal = async (req, res) => {
    const goal = await Goal.findOneAndUpdate(ownedBy(req), req.body, { returnDocument: 'after', runValidators: true })
    res.json({ success: true, message: 'Goal updated', data: found(goal) })
}

// DELETE /api/goals/:id
export const deleteGoal = async (req, res) => {
    found(await Goal.findOneAndDelete(ownedBy(req)))
    res.json({ success: true, message: 'Goal deleted' })
}
