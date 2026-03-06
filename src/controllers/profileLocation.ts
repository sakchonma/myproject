import {
  NextFunction,
  Request,
  Response
} from "express"
import Joi from "joi"
import validateRequest from "../middlewares/validateRequest"
import {
  createProfileLocation as createProfileLocationService,
} from "../services/profileLocation"
import {
  GLOBAL_MESSAGES
} from "../consts/globalMessages"
import {
  loggerErrorApi
} from '../middlewares/log'

const CreateProfileLocationSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    ip: Joi.string().required(),
    city: Joi.string().allow(''),
    countryCode: Joi.string().allow(''),
    countryName: Joi.string().allow(''),
    latitude: Joi.number(),
    longitude: Joi.number(),
    postal: Joi.string().allow(''),
    state: Joi.string().allow(''),
    countryFlagEmoji: Joi.string().allow('')
  })

  validateRequest(req, next, schema)
}

const CreateProfileLocation = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    ip,
    city,
    countryCode,
    countryName,
    latitude,
    longitude,
    postal,
    state,
    countryFlagEmoji,
  } = req.body
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  createProfileLocationService({
    address,
    ip,
    city,
    countryCode,
    countryName,
    latitude,
    longitude,
    postal,
    state,
    countryFlagEmoji
  }).then((result) => {
    if (result) {
      return res
        .status(200)
        .json({
          status: true,
          ...result,
        })
    } else {
      return res
        .status(200)
        .json({
          status: false,
          message: GLOBAL_MESSAGES.TRY_AGAIN
        })
    }
  })
    .catch((error: any) => {
      loggerErrorApi(res, 200, error)
      return res.status(200)
        .json({
          status: false,
          message: error
        })
    })
}

export {
  CreateProfileLocationSchema,
  CreateProfileLocation,
}