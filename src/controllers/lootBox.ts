import {
  NextFunction,
  Request,
  Response
} from "express"
import Joi from "joi"
import validateRequest from "../middlewares/validateRequest"
import {
  createLootBox as createLootBoxService,
} from "../services/lootBox"
import {
  GLOBAL_MESSAGES
} from "../consts/globalMessages"
import {
  loggerErrorApi
} from '../middlewares/log'

const CreateLootBoxSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    name: Joi.string().trim().max(250).required(),
    image: Joi.string().pattern(new RegExp("^.*\.(jpeg|png|jpg)$")).empty('').messages({
      "string.pattern.base": "Image must be a jpeg or png format.",
    }),
    description: Joi.string().trim().max(2000),
    item: Joi.array().items({
      name: Joi.string().trim().max(250).required(),
      probability: Joi.string().trim().required(),
      description: Joi.string().trim().max(2000),
      image: Joi.string().pattern(new RegExp("^.*\.(jpeg|png|jpg)$")).empty('').messages({
        "string.pattern.base": "Image must be a jpeg or png format.",
      }),
      type: Joi.string().trim(),
    }).required()
  })

  validateRequest(req, next, schema)
}

const CreateLootBox = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const {
    name,
    image,
    description,
    item
  } = req.body
  const userId = user._id
  const address = user.address
  createLootBoxService({
    address,
    userId,
    name,
    image,
    description,
    item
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
  CreateLootBox,
  CreateLootBoxSchema
}