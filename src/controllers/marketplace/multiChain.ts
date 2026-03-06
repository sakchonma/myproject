import {
  NextFunction,
  Request,
  Response
} from "express"
import Joi from "joi"
import validateRequest from "../../middlewares/validateRequest"
import {
  listMarketPlaceMultiChain as listMarketPlaceMultiChainService,
} from "../../services/marketplace/multiChain"
import {
  GLOBAL_MESSAGES
} from "../../consts/globalMessages"
import {
  loggerErrorApi
} from '../../middlewares/log'

const ListMarketPlaceMultiChainSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    chain: Joi.array().required(),
  })

  validateRequest(req, next, schema)
}

const ListMarketPlaceMultiChain = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    chain
  } = req.body
  listMarketPlaceMultiChainService({
    chain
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
  ListMarketPlaceMultiChainSchema,
  ListMarketPlaceMultiChain,
}