import {
  NextFunction,
  Request,
  Response
} from "express"
import Joi from "joi"
import validateRequest from "../../middlewares/validateRequest"
import {
  detailCollateral as detailCollateralService,
  listNegotiation as listNegotiationService,
  listCollateral as listCollateralService
} from "../../services/lending/collateral"
import {
  GLOBAL_MESSAGES
} from "../../consts/globalMessages"
import {
  loggerErrorApi
} from '../../middlewares/log'

const DetailCollateral = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    collateral,
  } = req.params
  detailCollateralService({
    collateral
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

const ListNegotiationSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    sort: Joi.string().empty(""),
    page: Joi.number().required(),
    limit: Joi.number().required()
  })

  validateRequest(req, next, schema)
}

const ListNegotiation = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const userId = user._id
  const {
    sort,
    page,
    limit
  } = req.body
  listNegotiationService({
    userId,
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


const ListCollateralSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    search: Joi.string().trim().empty(""),
    minLoanAmount: Joi.string().trim().empty(""),
    maxLoanAmount: Joi.string().trim().empty(""),
    currency: Joi.string().empty(""),
    chain: Joi.string().empty(""),
    sort: Joi.string().trim().empty(""),
    page: Joi.number().required(),
    limit: Joi.number().required()
  })

  validateRequest(req, next, schema)
}

const ListCollateral = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {

  const {
    search,
    minLoanAmount,
    maxLoanAmount,
    currency,
    chain,
    sort,
    page,
    limit
  } = req.body
  listCollateralService({
    search,
    minLoanAmount,
    maxLoanAmount,
    currency,
    chain,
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


export {
  DetailCollateral,
  ListNegotiationSchema,
  ListNegotiation,
  ListCollateralSchema,
  ListCollateral
}