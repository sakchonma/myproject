import {
  NextFunction,
  Request,
  Response
} from "express"
import Joi from "joi"
import validateRequest from "../../../middlewares/validateRequest"
import {
  listLootboxProject as listLootboxProjectService,
} from "../../../services/testnet/openapi/lootBox"
import {
  GLOBAL_MESSAGES
} from "../../../consts/globalMessages"
import {
  loggerErrorApi
} from '../../../middlewares/log'

const ListLootboxProjectSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    nameLootBox: Joi.string().empty(""),
    scStatus: Joi.string().empty(""),
    page: Joi.number().required(),
    limit: Joi.number().required(),
  })

  validateRequest(req, next, schema)
}

const ListLootboxProject = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    nameLootBox,
    scStatus,
    page,
    limit,
  } = req.body
  const {
    user
  }: any = req
  const userId = user._id
  listLootboxProjectService({
    userId,
    nameLootBox,
    scStatus,
    page,
    limit,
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
  ListLootboxProjectSchema,
  ListLootboxProject
}