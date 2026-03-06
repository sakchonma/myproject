import { NextFunction, Request, Response } from "express"
import Joi from "joi"
import validateRequest from "../../middlewares/validateRequest"
import { GLOBAL_MESSAGES } from "../../consts/globalMessages"
import { loggerErrorApi } from "../../middlewares/log"
import { VALIDATE_SPECIAL, CURRENCY_VALIDATE_SPECIAL } from "../../consts/validate"
import {
  createCurrency as createCurrencyService,
  listCurrency as listCurrencyService,
  updateCurrency as updateCurrencyService,
  deleteCurrency as deleteCurrencyService
} from "../../services/admin/currency"

const CreateCurrencySchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    chain: Joi.string().required(),
    symbol: Joi.string().required().regex(CURRENCY_VALIDATE_SPECIAL, { invert: true }),
    currencyName: Joi.string().required().regex(CURRENCY_VALIDATE_SPECIAL, { invert: true }),
    addressCoin: Joi.string().required(),
    isStablecoin: Joi.boolean().required(),
    image: Joi.string().required(),
    feature: Joi.string().required()
  })
  validateRequest(req, next, schema)
}

const CreateCurrency = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    chain,
    symbol,
    currencyName,
    isStablecoin,
    image,
    addressCoin,
    feature
  } = req.body
  createCurrencyService({
    chain,
    symbol,
    currencyName,
    isStablecoin,
    image,
    addressCoin,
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

const ListCurrencySchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    currencyName: Joi.string().empty(""),
    chain: Joi.string().trim().empty(""),
    feature: Joi.string().trim().empty(""),
    featureName: Joi.string().trim().empty(""),
    chainId: Joi.number(),
    sort: Joi.string().trim().empty(""),
    page: Joi.number().min(1).required(),
    limit: Joi.number().min(1).required(),
  })
  validateRequest(req, next, schema)
}

const ListCurrency = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    currencyName,
    feature,
    chain,
    chainId,
    featureName,
    sort,
    page,
    limit
  } = req.body
  listCurrencyService({
    currencyName,
    feature,
    featureName,
    chain,
    chainId,
    sort,
    page,
    limit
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

const UpdateCurrencySchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    currencyId: Joi.string().required(),
    chain: Joi.string().required(),
    symbol: Joi.string().required().regex(CURRENCY_VALIDATE_SPECIAL, { invert: true }),
    currencyName: Joi.string().required().regex(CURRENCY_VALIDATE_SPECIAL, { invert: true }),
    addressCoin: Joi.string().required(),
    isStablecoin: Joi.boolean().required(),
    image: Joi.string().required(),
    feature: Joi.string().required()
  })
  validateRequest(req, next, schema)
}

const UpdateCurrency = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    currencyId,
    chain,
    symbol,
    currencyName,
    isStablecoin,
    image,
    addressCoin,
    feature
  } = req.body
  updateCurrencyService({
    currencyId,
    chain,
    symbol,
    currencyName,
    isStablecoin,
    image,
    addressCoin,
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

const DeleteCurrency = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    id
  } = req.params
  deleteCurrencyService(id)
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
  CreateCurrency,
  CreateCurrencySchema,
  ListCurrency,
  ListCurrencySchema,
  UpdateCurrency,
  UpdateCurrencySchema,
  DeleteCurrency,
}