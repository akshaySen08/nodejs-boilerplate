/**
 * Validates request parts against Zod schemas.
 *   router.post('/', validate({ body: createSchema }), handler)
 * The body is replaced with the parsed result, so unknown fields never reach a controller.
 * A ZodError thrown here is formatted by the error handler.
 */
export const validate = (schemas) => (req, res, next) => {
    if (schemas.params) schemas.params.parse(req.params)
    if (schemas.body) req.body = schemas.body.parse(req.body ?? {})
    next()
}
