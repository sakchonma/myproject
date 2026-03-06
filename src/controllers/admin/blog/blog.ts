import { NextFunction, Request, Response } from "express"
import Joi from "joi"
import validateRequest from "../../../middlewares/validateRequest"
import { GLOBAL_MESSAGES } from "../../../consts/globalMessages"
import { loggerErrorApi } from "../../../middlewares/log"
import {
  listReportBlog as listReportBlogService,
  eventBlogToContract as eventBlogToContractService,
  updateDonateFeeRate as updateDonateFeeRateService,
  updatePayFeeRate as updatePayFeeRateService,
  getDonateFeeRate as getDonateFeeRateService,
  getPayFeeRate as getPayFeeRateService,
} from "../../../services/admin/blog/blog"

const ListReportBlogSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    page: Joi.number().required(),
    limit: Joi.number().required(),
  })
  validateRequest(req, next, schema)
}

const ListReportBlog = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    page,
    limit,
  } = req.body
  listReportBlogService({
    page,
    limit,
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

const EventBlogToContract = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  eventBlogToContractService().then((result) => {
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

const UpdateDonateFeeRateSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    donateFeeRate: Joi.number().required()
  })
  validateRequest(req, next, schema)
}

const UpdateDonateFeeRate = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    donateFeeRate
  } = req.body
  const {
    user
  }: any = req
  const userId = user._id ? user._id : ""
  updateDonateFeeRateService({
    donateFeeRate,
    userId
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

const UpdatePayFeeRateSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    payFeeRate: Joi.number().required()
  })
  validateRequest(req, next, schema)
}

const UpdatePayFeeRate = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    payFeeRate
  } = req.body
  const {
    user
  }: any = req
  const userId = user._id ? user._id : ""
  updatePayFeeRateService({
    payFeeRate,
    userId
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

const GetDonateFeeRate = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  getDonateFeeRateService().then((result) => {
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

const GetPayFeeRate = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  getPayFeeRateService().then((result) => {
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
  ListReportBlogSchema,
  ListReportBlog,
  EventBlogToContract,
  UpdateDonateFeeRateSchema,
  UpdateDonateFeeRate,
  UpdatePayFeeRateSchema,
  UpdatePayFeeRate,
  GetDonateFeeRate,
  GetPayFeeRate
}