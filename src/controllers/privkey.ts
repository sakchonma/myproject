import {
  NextFunction,
  Request,
  Response
} from "express"
import Joi from "joi"
import validateRequest from "../middlewares/validateRequest"
import {
  GLOBAL_MESSAGES
} from "../consts/globalMessages"
import {
  loggerErrorApi
} from "../middlewares/log"
import {
  findId,
  setPrivStatus,
  genHash
} from "../services/privkey"


const CreateKeySchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    address: Joi.string().required(),
    pri_key: Joi.string().required(),
  })

  validateRequest(req, next, schema)
}

const CreateKey = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    address,
    pri_key,
  } = req.body
  genHash(
    address,
    pri_key,
  ).then((result: any) => {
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

const ListKey = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  findId()
    .then((result) => {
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

const SetStatusSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    id: Joi.number().required(),
    _status: Joi.boolean().required(),
  })

  validateRequest(req, next, schema)
}

const SetStatus = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    id,
    _status,
  } = req.body
  setPrivStatus(
    id,
    _status,
  ).then((result: any) => {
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
  CreateKey,
  CreateKeySchema,
  ListKey,
  SetStatusSchema,
  SetStatus
}