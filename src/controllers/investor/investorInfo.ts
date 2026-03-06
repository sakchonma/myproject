import {
  NextFunction,
  Request,
  Response
} from "express"
import Joi from "joi"
import validateRequest from "../../middlewares/validateRequest"
import {
  createInvestorInfo as createInvestorInfoService,
  updateInvestorInfo as updateInvestorInfoService,
  detailInvestorInfo as detailInvestorInfoService
} from "../../services/investor/investorInfo"
import {
  GLOBAL_MESSAGES
} from "../../consts/globalMessages"
import {
  loggerErrorApi
} from '../../middlewares/log'

const CreateInvestorInfoSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    addressWallet: Joi.string().required(),
    name: Joi.string().max(50).required(),
    key: Joi.string().required(),
    provide: Joi.array().required(),
    contacts: Joi.array().required().min(1).items(
      Joi.object({
        socialType: Joi.string().required(),
        url: Joi.string().required(),
      })
    ),
    information: Joi.string().max(1000).required(),
    suggestions: Joi.array(),
    emailVerification: Joi.string().email().required(),
  })

  validateRequest(req, next, schema)
}

const CreateInvestorInfo = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  const {
    addressWallet,
    name,
    key,
    provide,
    contacts,
    information,
    suggestions,
    emailVerification,
  } = req.body
  createInvestorInfoService({
    address,
    addressWallet,
    name,
    key,
    provide,
    contacts,
    information,
    suggestions,
    emailVerification,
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

const UpdateInvestorInfoSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    investorInfoId: Joi.string().required(),
    addressWallet: Joi.string(),
    name: Joi.string(),
    contacts: Joi.array(),
    information: Joi.string(),
    suggestions: Joi.array(),
    emailVerification: Joi.string(),
  })

  validateRequest(req, next, schema)
}

const UpdateInvestorInfo = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  const {
    investorInfoId,
    addressWallet,
    name,
    contacts,
    information,
    suggestions,
    emailVerification,
  } = req.body
  updateInvestorInfoService({
    address,
    investorInfoId,
    addressWallet,
    name,
    contacts,
    information,
    suggestions,
    emailVerification,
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

const DetailInvestorInfo = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const userId = user._id ? user._id : null
  detailInvestorInfoService({
    userId,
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
  CreateInvestorInfoSchema,
  CreateInvestorInfo,
  UpdateInvestorInfoSchema,
  UpdateInvestorInfo,
  DetailInvestorInfo
}