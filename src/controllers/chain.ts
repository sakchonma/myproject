import { NextFunction, Request, Response } from "express"
import Joi from "joi"
import validateRequest from "../middlewares/validateRequest"
import { GLOBAL_MESSAGES } from "../consts/globalMessages"
import { loggerErrorApi } from "../middlewares/log"
import { VALIDATE_SPECIAL } from "../consts/validate"
import {
  listChain as listChainService,
  addOnChainId as addOnChainIdService,
  listCurrency as listCurrencyService,
  listChainByFeature as listChainByFeatureService,
  listCurrencyByChain as listCurrencyByChainService,
  listCurrencyByFeatureAndChain as listCurrencyByFeatureAndChainService
} from "../services/chain"

const ListChainSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    page: Joi.number().required(),
    limit: Joi.number().required(),
    sort: Joi.string().required().required().regex(VALIDATE_SPECIAL, { invert: true }),
    name: Joi.string().empty("").regex(VALIDATE_SPECIAL, { invert: true }),
  })
  validateRequest(req, next, schema)
}

const ListChain = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    page,
    limit,
    sort,
    name,
  } = req.body
  listChainService({
    page,
    limit,
    sort,
    name,
  })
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

const AddOnChainIdSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    tableName: Joi.string().required(),
  })
  validateRequest(req, next, schema)
}

const AddOnChainId = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    tableName,
  } = req.body
  addOnChainIdService({
    tableName,
  })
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

const ListCurrency = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    feature
  } = req.params
  listCurrencyService({
    feature
  })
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

const ListChainByFeature = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    feature
  } = req.params
  listChainByFeatureService({
    feature
  })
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

const ListCurrencyByChainSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    chain: Joi.array().required(),
  })

  validateRequest(req, next, schema)
}

const ListCurrencyByChain = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    chain
  } = req.body
  listCurrencyByChainService({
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

const ListCurrencyByFeatureAndChain = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    featureName,
    chainId
  } = req.params
  listCurrencyByFeatureAndChainService({
    featureName,
    chainId
  })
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
export {
  ListChainSchema,
  ListChain,
  AddOnChainIdSchema,
  AddOnChainId,
  ListCurrency,
  ListChainByFeature,
  ListCurrencyByChainSchema,
  ListCurrencyByChain,
  ListCurrencyByFeatureAndChain
}