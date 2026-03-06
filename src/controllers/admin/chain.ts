import {
  NextFunction,
  Request,
  Response
} from "express"
import Joi from "joi"
import validateRequest from "../../middlewares/validateRequest"
import { GLOBAL_MESSAGES } from "../../consts/globalMessages"
import { loggerErrorApi } from "../../middlewares/log"
import {
  createChain as createChainService,
  listChain as listChainService,
  setActiveChain as setActiveChainService,
} from "../../services/admin/chain"

const CreateChainSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    name: Joi.string().required(),
    chainId: Joi.number().required(),
    image: Joi.string().required()
  })
  validateRequest(req, next, schema)
}

const CreateChain = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    name,
    chainId,
    image
  } = req.body
  const {
    user
  }: any = req
  createChainService({
    name,
    chainId,
    image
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

const ListChainSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    name: Joi.string().empty(""),
    sort: Joi.string().empty(""),
    page: Joi.number().required(),
    limit: Joi.number().required(),
  })
  validateRequest(req, next, schema)
}

const ListChain = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    name,
    sort,
    page,
    limit
  } = req.body
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  listChainService({
    address,
    name,
    sort,
    page,
    limit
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

const SetActiveChainSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    chainId: Joi.string().required(),
    active: Joi.boolean().required(),
  })
  validateRequest(req, next, schema)
}

const SetActiveChain = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    chainId,
    active,
  } = req.body
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  setActiveChainService({
    address,
    chainId,
    active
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
  CreateChainSchema,
  CreateChain,
  ListChainSchema,
  ListChain,
  SetActiveChainSchema,
  SetActiveChain
}