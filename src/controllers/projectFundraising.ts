import {
  NextFunction,
  Request,
  Response
} from "express"
import Joi from "joi"
import validateRequest from "../middlewares/validateRequest"
import {
  listProjectFundraising as listProjectFundraisingService,
  listInvestorInvestProject as listInvestorInvestProjectService,
  fundraisingProjectDetail as fundraisingProjectDetailService
} from "../services/projectFundraising"
import {
  GLOBAL_MESSAGES
} from "../consts/globalMessages"
import {
  loggerErrorApi
} from '../middlewares/log'

const ListFundraisingSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    page: Joi.number().required(),
    sort: Joi.string().valid('date', 'raised').required(),
    limit: Joi.number().required(),
  })

  validateRequest(req, next, schema)
}

const ListFundraising = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    page,
    sort,
    limit,
  } = req.body
  listProjectFundraisingService({
    page,
    sort,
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

const ListInvestorInvestSchema = (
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

const ListInvestorInvest = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    page,
    limit,
  } = req.body
  listInvestorInvestProjectService({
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

const GetFundraisingProjectDetail = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    project
  } = req.params
  fundraisingProjectDetailService({
    project,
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
  ListFundraisingSchema,
  ListFundraising,
  ListInvestorInvestSchema,
  ListInvestorInvest,
  GetFundraisingProjectDetail
}