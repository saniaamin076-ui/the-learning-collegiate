class AppError extends Error {
    constructor(message, statusCode = 400, details = undefined) {
        super(message);
        this.statusCode = statusCode;
        this.details = details;
    }
}

function notFoundHandler(req, res) {
    res.status(404).json({
        error: 'Resource not found',
        path: req.originalUrl,
    });
}

function errorHandler(err, req, res, _next) {
    if (err.name === 'ZodError') {
        const fieldErrors = {};
        for (const issue of err.issues) {
            const key = issue.path.join('.') || 'form';
            if (!fieldErrors[key]) {
                fieldErrors[key] = issue.message;
            }
        }
        return res.status(400).json({
            error: 'Validation failed. Please check the highlighted fields.',
            fieldErrors,
        });
    }

    if (err.code === 11000) {
        const dupField = Object.keys(err.keyPattern || {})[0] || 'record';
        return res.status(409).json({
            error: `A record with that ${dupField} already exists.`,
        });
    }

    if (err.name === 'CastError') {
        return res.status(400).json({ error: 'Invalid record identifier.' });
    }

    const statusCode = err.statusCode || 500;
    const message =
        statusCode >= 500 && process.env.NODE_ENV === 'production'
            ? 'An unexpected server error occurred.'
            : err.message || 'An unexpected error occurred.';

    if (statusCode >= 500 && process.env.NODE_ENV !== 'test') {
        console.error('[ServerError]', err);
    }

    res.status(statusCode).json({
        error: message,
        ...(err.details ? { details: err.details } : {}),
    });
}

module.exports = { AppError, notFoundHandler, errorHandler };

