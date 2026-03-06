import {
  NextFunction,
  Request,
  Response
} from "express"
import Joi from "joi"
import validateRequest from "../../middlewares/validateRequest"
import {
  updateTime as updateTimeService
} from "../../services/admin/ownerStaked"
import {
  GLOBAL_MESSAGES
} from "../../consts/globalMessages"
import {
  loggerErrorApi
} from '../../middlewares/log'

const UpdateTimeSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    stakingId: Joi.string().required(),
    time: Joi.number().required(),
  })

  validateRequest(req, next, schema)
}

const UpdateTime = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    stakingId,
    time
  } = req.body
  updateTimeService({
    stakingId,
    time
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
  UpdateTimeSchema,
  UpdateTime
}