const errorHandler   = (err, req, res, next) => {
    // res.statusCode is 200 unless a handler set an error status before throwing
    let statusCode = res.statusCode !== 200 ? res.statusCode : err.statusCode || 500

    // bad ids and failed schema validation are client errors
    if (err.name === 'CastError' || err.name === 'ValidationError') {
        statusCode = 400
    }

    res.status(statusCode)

    res.json({
        message: err.message,
        stack: process.env.NODE_ENV === 'production' ? null : err.stack
    })
}

module.exports = {
    errorHandler    
}