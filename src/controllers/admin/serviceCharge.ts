import { NextFunction, Request, Response } from "express"
import Joi from "joi"
import validateRequest from "../../middlewares/validateRequest"
import { GLOBAL_MESSAGES } from "../../consts/globalMessages"
import { loggerErrorApi } from "../../middlewares/log"
import { VALIDATE_SPECIAL } from "../../consts/validate"
import {
  createServiceCharge as createServiceChargeService,
  updateServiceCharge as updateServiceChargeService,
  updateActiveServiceCharge as updateActiveServiceChargeService,
  listServiceCharge as listServiceChargeService
} from "../../services/admin/serviceCharge"

const CreateServiceChargeSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    feature: Joi.string().required(),
    event: Joi.string().required(),
    serviceCharge: Joi.number().required(),
    creatorFee: Joi.number().required(),
    token: Joi.string().required()
  })
  validateRequest(req, next, schema)
}

const CreateServiceCharge = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    feature,
    event,
    serviceCharge,
    creatorFee,
    token
  } = req.body
  createServiceChargeService({
    feature,
    event,
    serviceCharge,
    creatorFee,
    token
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

const UpdateServiceChargeSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    id: Joi.string().required(),
    serviceCharge: Joi.number().required(),
    creatorFee: Joi.number().required(),
    token: Joi.string().required()
  })
  validateRequest(req, next, schema)
}

const UpdateServiceCharge = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    id,
    serviceCharge,
    creatorFee,
    token
  } = req.body
  updateServiceChargeService({
    id,
    serviceCharge,
    creatorFee,
    token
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

const UpdateActiveServiceChargeSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    id: Joi.string().required(),
    active: Joi.boolean().required()
  })
  validateRequest(req, next, schema)
}

const UpdateActiveServiceCharge = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    id,
    active
  } = req.body
  updateActiveServiceChargeService({
    id,
    active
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
const ListServiceChargeSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    page: Joi.number().required(),
    limit: Joi.number().required(),
    feature: Joi.string().required(),
    event: Joi.string().optional().empty(""),
    token: Joi.string().optional().empty("")
  })
  validateRequest(req, next, schema)
}

const ListServiceCharge = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    page,
    limit,
    feature,
    event,
    token
  } = req.body
  listServiceChargeService({
    page,
    limit,
    feature,
    event,
    token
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
  CreateServiceCharge,
  CreateServiceChargeSchema,
  UpdateServiceCharge,
  UpdateServiceChargeSchema,
  UpdateActiveServiceCharge,
  UpdateActiveServiceChargeSchema,
  ListServiceChargeSchema,
  ListServiceCharge
}