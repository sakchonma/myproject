import { NextFunction, Request, Response } from "express"
import Joi from "joi"
import validateRequest from "../../middlewares/validateRequest"
import { GLOBAL_MESSAGES } from "../../consts/globalMessages"
import { loggerErrorApi } from "../../middlewares/log"
import { VALIDATE_SPECIAL } from "../../consts/validate"
import {
  createStableCoin as createStableCoinService,
  updateStableCoin as updateStableCoinService,
  listStableCoin as listStableCoinService,
  deleteStableCoin as deleteStableCoinService,
  addStableCoin as addStableCoinService,
  updateStatusStableCoin as updateStatusStableCoinService
} from "../../services/admin/stableCoin"

const CreateStableCoinSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    chain: Joi.string().required(),
    symbol: Joi.string().required().regex(VALIDATE_SPECIAL, { invert: true }),
    currencyName: Joi.string().required().regex(VALIDATE_SPECIAL, { invert: true }),
    addressCoin: Joi.string().required(),
    isStablecoin: Joi.boolean().required(),
    image: Joi.string().required()
  })
  validateRequest(req, next, schema)
}

const CreateStableCoin = async (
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
    addressCoin
  } = req.body
  createStableCoinService({
    chain,
    symbol,
    currencyName,
    isStablecoin,
    image,
    addressCoin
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

const UpdateStableCoinSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    stableCoinId: Joi.string().required(),
    chain: Joi.string().required(),
    addressCoin: Joi.string().required(),
    symbol: Joi.string().required().regex(VALIDATE_SPECIAL, { invert: true }),
    currencyName: Joi.string().required().regex(VALIDATE_SPECIAL, { invert: true }),
    isStablecoin: Joi.boolean().required(),
    image: Joi.string().required()
  })
  validateRequest(req, next, schema)
}

const UpdateStableCoin = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    stableCoinId,
    chain,
    symbol,
    currencyName,
    isStablecoin,
    addressCoin,
    image,
  } = req.body
  updateStableCoinService({
    stableCoinId,
    chain,
    symbol,
    currencyName,
    addressCoin,
    isStablecoin,
    image,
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

const ListStableCoinSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    page: Joi.number().required(),
    limit: Joi.number().required(),
    sort: Joi.string().required().required().regex(VALIDATE_SPECIAL, { invert: true }),
    symbol: Joi.string().empty("").regex(VALIDATE_SPECIAL, { invert: true }),
    currencyName: Joi.string().empty("").regex(VALIDATE_SPECIAL, { invert: true }),
  })
  validateRequest(req, next, schema)
}

const ListStableCoin = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    page,
    limit,
    sort,
    symbol,
    currencyName
  } = req.body
  listStableCoinService({
    page,
    limit,
    sort,
    symbol,
    currencyName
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

const DeleteStableCoin = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const stableCoinId = req.params.stableCoinId
  deleteStableCoinService({
    stableCoinId,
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

const AddStableCoin = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  addStableCoinService().then((result) => {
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

const UpdateStatusStableCoinSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    stablecoin: Joi.string().required(),
    status: Joi.boolean().required()
  })
  validateRequest(req, next, schema)
}

const UpdateStatusStableCoin = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    stablecoin,
    status
  } = req.body
  updateStatusStableCoinService({
    stablecoin,
    status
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
  CreateStableCoinSchema,
  CreateStableCoin,
  UpdateStableCoinSchema,
  UpdateStableCoin,
  ListStableCoinSchema,
  ListStableCoin,
  DeleteStableCoin,
  AddStableCoin,
  UpdateStatusStableCoinSchema,
  UpdateStatusStableCoin
}