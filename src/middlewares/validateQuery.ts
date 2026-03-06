import { 
  NextFunction, 
  Request, 
} from "express"
import { ObjectSchema } from "joi"

export default async (
  req: Request,
  next: NextFunction,
  schema: ObjectSchema
) => {
  try {
    if (req.query) {
      const options = {
        abortEarly: false, // include all errors
        allowUnknown: true, // ignore unknown props
        stripUnknown: true // remove unknown props
      }
      const value = await schema.validateAsync(req.query, options)

      req.query = value
      next()
    } else {
      next(`Validation error: undefined`)
    }
  } catch(error: any) {
    next(`Validation error: ${error.details.map(x => x.message).join(', ')}`)
  }
}