import { GLOBAL_MESSAGES } from "../consts/globalMessages"

export default (err, req, res, next) => {
  switch (true) {
    case typeof err === 'string':
      // custom application error
      const is404 = err.toLowerCase().endsWith('not found')
      const statusCode = is404 ? 404 : 400;
      return res.status(statusCode).json({ message: err })

    case err.name === 'ValidationError':
      // mongoose validation error
      return res.status(400).json({ message: err.message })

    case err.name === 'UnauthorizedError':
      // jwt authentication error
      return res.status(401).json({ message: GLOBAL_MESSAGES.UNAUTHORIZED })

    default:
      return res.status(500).json({ message: err.message })

  }
}