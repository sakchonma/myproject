import { NextFunction, Request, Response } from "express"
import Joi from "joi"
import validateRequest from "../../middlewares/validateRequest"
import { GLOBAL_MESSAGES } from "../../consts/globalMessages"
import { loggerErrorApi } from "../../middlewares/log"
import { VALIDATE_SPECIAL } from "../../consts/validate"
import {
  createChainList as createChainListService,
  getChainList as getChainListService,
  updateChainList as updateChainListService,
  listChainList as listChainListService,
  deleteChainList as deleteChainListService,
} from "../../services/admin/chainList"

const CreateChainListSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    networkName: Joi.string().required().regex(VALIDATE_SPECIAL, { invert: true }),
    rpcUrl: Joi.string().required(),
    currencySymbol: Joi.string().required().regex(VALIDATE_SPECIAL, { invert: true }),
    blockExplorerUrl: Joi.string().optional(),
    chain: Joi.string().required(),
  })
  validateRequest(req, next, schema)
}

const CreateChainList = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    networkName,
    rpcUrl,
    currencySymbol,
    blockExplorerUrl,
    chain,
  } = req.body
  createChainListService({
    networkName,
    rpcUrl,
    currencySymbol,
    blockExplorerUrl,
    chain,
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

const UpdateChainListSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    chainListId: Joi.string().required(),
    networkName: Joi.string().required().regex(VALIDATE_SPECIAL, { invert: true }),
    rpcUrl: Joi.string().required(),
    currencySymbol: Joi.string().required().regex(VALIDATE_SPECIAL, { invert: true }),
    blockExplorerUrl: Joi.string().optional(),
    chain: Joi.string().required(),
  })
  validateRequest(req, next, schema)
}

const UpdateChainList = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    chainListId,
    networkName,
    rpcUrl,
    currencySymbol,
    blockExplorerUrl,
    chain,
  } = req.body
  updateChainListService({
    chainListId,
    networkName,
    rpcUrl,
    currencySymbol,
    blockExplorerUrl,
    chain,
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

const ListChainListSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    page: Joi.number().required(),
    limit: Joi.number().required(),
    sort: Joi.string().required().required().regex(VALIDATE_SPECIAL, { invert: true }),
    networkName: Joi.string().empty("").regex(VALIDATE_SPECIAL, { invert: true }),
  })
  validateRequest(req, next, schema)
}

const ListChainList = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    page,
    limit,
    sort,
    networkName,
  } = req.body
  listChainListService({
    page,
    limit,
    sort,
    networkName,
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

const DeleteChainList = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const chainListId = req.params.chainListId
  deleteChainListService({
    chainListId,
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

const GetChainList = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    chainId
  } = req.params
  getChainListService({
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
  CreateChainListSchema,
  CreateChainList,
  UpdateChainListSchema,
  UpdateChainList,
  ListChainListSchema,
  ListChainList,
  DeleteChainList,
  GetChainList
}