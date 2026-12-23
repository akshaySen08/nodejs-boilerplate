import bcrypt from 'bcryptjs'
import { User } from '../models/user.model.js'
import { AppError } from '../utils/AppError.js'
import { signToken } from '../utils/token.js'

const authData = (user) => ({
    user: { _id: user._id, name: user.name, email: user.email },
    token: signToken(user._id),
})

// POST /api/users (public)
export const registerUser = async (req, res) => {
    const { name, email, password } = req.body

    if (await User.exists({ email })) {
        throw new AppError(409, 'User already exists')
    }

    const user = await User.create({ name, email, password: await bcrypt.hash(password, 10) })

    res.status(201).json({ success: true, message: 'User registered', data: authData(user) })
}

// POST /api/users/login (public)
export const loginUser = async (req, res) => {
    const { email, password } = req.body
    const user = await User.findOne({ email }).select('+password')

    // one message for both cases, so the response does not reveal which emails exist
    if (!user || !(await bcrypt.compare(password, user.password))) {
        throw new AppError(401, 'Invalid credentials')
    }

    res.json({ success: true, message: 'Logged in', data: authData(user) })
}

// GET /api/users/me (private)
export const getMe = async (req, res) => {
    res.json({ success: true, data: req.user })
}
