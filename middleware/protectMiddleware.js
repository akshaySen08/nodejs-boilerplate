const jwt = require('jsonwebtoken')
const asyncHandler = require('express-async-handler')
const User = require('../models/userModel')


const protect = asyncHandler(async (req, res, next) => {

    const [scheme, token] = (req.headers.authorization || '').split(' ')

    if (scheme !== "Bearer" || !token) {
        res.status(401)
        throw new Error("Not authorized no token")
    }

    try {
        // verify the token
        const decoded = jwt.verify(token, process.env.JWT_SECRET)

        req.user = await User.findById(decoded.id).select('-password')
    } catch (error) {
        console.log({error});

        res.status(401)

        throw new Error("Not authorized")
    }

    // the token can outlive the account it was issued for
    if (!req.user) {
        res.status(401)
        throw new Error("Not authorized")
    }

    next()
})

module.exports = protect