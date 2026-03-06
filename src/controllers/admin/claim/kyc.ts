import { NextFunction, Request, Response } from "express"
import Joi from "joi"
import validateRequest from "../../../middlewares/validateRequest"
import { GLOBAL_MESSAGES } from "../../../consts/globalMessages"
import { loggerErrorApi } from "../../../middlewares/log"
import {
  listClaimKYC as listClaimKYCService,
  detailClaimKYC as detailClaimKYCService,
  updateClaimKYC as updateClaimKYCService
} from "../../../services/admin/claim/kyc"

const ListClaimKYCSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    search: Joi.string().empty(''),
    statusVerify: Joi.string().empty(''),
    chainId: Joi.string().empty(''),
    page: Joi.number().required(),
    limit: Joi.number().required()
  })
  validateRequest(req, next, schema)
}

const ListClaimKYC = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    search,
    statusVerify,
    chainId,
    page,
    limit
  } = req.body
  listClaimKYCService({
    search,
    statusVerify,
    chainId,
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
const DetailClaimKYC = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    id
  } = req.params
  detailClaimKYCService({
    id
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

const UpdateClaimKYCSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    claimId: Joi.string().required(),
    statusVerify: Joi.string().required(),
  })
  validateRequest(req, next, schema)
}

const UpdateClaimKYC = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    claimId,
    statusVerify
  } = req.body
  updateClaimKYCService({
    claimId,
    statusVerify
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
  ListClaimKYC,
  ListClaimKYCSchema,
  DetailClaimKYC,
  UpdateClaimKYCSchema,
  UpdateClaimKYC
}