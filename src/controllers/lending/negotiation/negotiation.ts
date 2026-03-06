import {
  NextFunction,
  Request,
  Response
} from "express"
import Joi from "joi"
import validateRequest from "../../../middlewares/validateRequest"
import {
  createNegotiation as createNegotiationService,
  acceptOfferNegotiation as acceptOfferNegotiationService,
  rejectOfferNegotiation as rejectOfferNegotiationService,
  listNegotiation as listNegotiationService
} from "../../../services/lending/negotiation/negotiation"
import {
  GLOBAL_MESSAGES
} from "../../../consts/globalMessages"
import {
  loggerErrorApi
} from '../../../middlewares/log'

const CreateNegotiationSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    collateral: Joi.string().required(),
    to: Joi.string().required(),
    loanPrincipal: Joi.string().required(),
    payment: Joi.object().keys({
      loanTerm: Joi.number().required(),
      paymentFrequency: Joi.number().required(),
      apr: Joi.number().required(),
      loanExtensionTime: Joi.number().optional()
    }).required()
  })

  validateRequest(req, next, schema)
}

const CreateNegotiation = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const userId = user._id
  const {
    collateral,
    to,
    loanPrincipal,
    payment
  } = req.body
  createNegotiationService({
    userId,
    collateral,
    to,
    loanPrincipal,
    payment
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

const AcceptOfferNegotiationSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    negotiation: Joi.string().required()
  })

  validateRequest(req, next, schema)
}

const AcceptOfferNegotiation = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const userId = user._id
  const {
    negotiation
  } = req.body
  acceptOfferNegotiationService({
    userId,
    negotiation,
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

const RejectOfferNegotiationSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    negotiation: Joi.string().required()
  })

  validateRequest(req, next, schema)
}

const RejectOfferNegotiation = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const userId = user._id
  const {
    negotiation
  } = req.body
  rejectOfferNegotiationService({
    userId,
    negotiation,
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
    limit: Joi.number().required(),
    collateral: Joi.string().required(),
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
    collateral,
    sort,
    page,
    limit
  } = req.body
  listNegotiationService({
    userId,
    collateral,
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
  CreateNegotiationSchema,
  CreateNegotiation,
  AcceptOfferNegotiationSchema,
  AcceptOfferNegotiation,
  RejectOfferNegotiationSchema,
  RejectOfferNegotiation,
  ListNegotiationSchema,
  ListNegotiation
}