import {
  NextFunction,
  Request,
  Response
} from "express"
import Joi from "joi"
import validateRequest from "../../middlewares/validateRequest"
import {
  listHighlight as listHighlightService,
} from "../../services/project/projectHighlight"
import {
  GLOBAL_MESSAGES
} from "../../consts/globalMessages"

import {
  loggerErrorApi
} from '../../middlewares/log'

const ListHighlightSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    page: Joi.number().required(),
    limit: Joi.number().required(),
    sort: Joi.string().required(),
  })

  validateRequest(req, next, schema)
}

const ListHighlight = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    page,
    limit,
    sort,
  } = req.body
  listHighlightService({
    page,
    limit,
    sort,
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
  ListHighlightSchema,
  ListHighlight,
}