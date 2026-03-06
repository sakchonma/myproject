import {
  NextFunction,
  Request,
  Response
} from "express"
import Joi from "joi"
import validateRequest from "../../../middlewares/validateRequest"
import {
  listMarketPlaceOfferReceived as listMarketPlaceOfferReceivedService,
  listMarketPlaceOfferSend as listMarketPlaceOfferSendService,
  listMarketPlaceOfferCompleted as listMarketPlaceOfferCompletedService,
  detailMarketPlaceOffer as detailMarketPlaceOfferService,
  createCounterMarketPlaceOffer as createCounterMarketPlaceOfferService,
  acceptMarketPlaceOffer as acceptMarketPlaceOfferService,
} from "../../../services/marketplace/seller/offer"
import {
  GLOBAL_MESSAGES
} from "../../../consts/globalMessages"
import {
  loggerErrorApi
} from '../../../middlewares/log'

const ListMarketPlaceOfferReceivedSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    search: Joi.string().empty(""),
    sort: Joi.string().empty(""),
    page: Joi.number().required(),
    limit: Joi.number().required()
  })

  validateRequest(req, next, schema)
}

const ListMarketPlaceOfferReceived = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const userId = user._id ? user._id : ""
  const {
    search,
    sort,
    page,
    limit
  } = req.body
  listMarketPlaceOfferReceivedService({
    userId,
    search,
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

const ListMarketPlaceOfferSendSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    search: Joi.string().empty(""),
    sort: Joi.string().empty(""),
    page: Joi.number().required(),
    limit: Joi.number().required()
  })

  validateRequest(req, next, schema)
}

const ListMarketPlaceOfferSend = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const userId = user._id ? user._id : ""
  const {
    search,
    sort,
    page,
    limit
  } = req.body
  listMarketPlaceOfferSendService({
    userId,
    search,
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

const ListMarketPlaceOfferCompletedSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    search: Joi.string().empty(""),
    sort: Joi.string().empty(""),
    page: Joi.number().required(),
    limit: Joi.number().required()
  })

  validateRequest(req, next, schema)
}

const ListMarketPlaceOfferCompleted = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const userId = user._id ? user._id : ""
  const {
    search,
    sort,
    page,
    limit
  } = req.body
  listMarketPlaceOfferCompletedService({
    userId,
    search,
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

const DetailMarketPlaceOffer = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const userId = user._id ? user._id : ""
  const itemOrBundelId = req.params.idOffer
  const isBundle = req.params.isBundle
  const buyerId = req.params.idBuyer
  detailMarketPlaceOfferService({
    userId,
    itemOrBundelId,
    isBundle,
    buyerId,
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

const CreateCounterMarketPlaceOfferSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    item: Joi.string().empty(""),
    bundle: Joi.string().empty(""),
    sell: Joi.string().required(),
    to: Joi.string().required(),
    priceCounter: Joi.string().required(),
    txHash: Joi.string().required(),
  }).or('item', 'bundle')

  validateRequest(req, next, schema)
}

const CreateCounterMarketPlaceOffer = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const userId = user._id ? user._id : null
  const ipAddress = req.ip
  const {
    item,
    bundle,
    sell,
    to,
    priceCounter,
    txHash,
  } = req.body
  createCounterMarketPlaceOfferService({
    userId,
    ipAddress,
    item,
    bundle,
    sell,
    to,
    priceCounter,
    txHash,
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

const AcceptMarketPlaceOfferSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    item: Joi.string().empty(""),
    bundle: Joi.string().empty(""),
    sell: Joi.string().required(),
    to: Joi.string().required(),
    priceOffer: Joi.string().required(),
    txHash: Joi.string().required(),
  }).or('item', 'bundle')

  validateRequest(req, next, schema)
}

const AcceptMarketPlaceOffer = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const userId = user._id ? user._id : null
  const ipAddress = req.ip
  const {
    item,
    bundle,
    sell,
    to,
    priceOffer,
    txHash,
  } = req.body
  acceptMarketPlaceOfferService({
    userId,
    ipAddress,
    item,
    bundle,
    sell,
    to,
    priceOffer,
    txHash,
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
  ListMarketPlaceOfferReceivedSchema,
  ListMarketPlaceOfferReceived,
  ListMarketPlaceOfferSendSchema,
  ListMarketPlaceOfferSend,
  ListMarketPlaceOfferCompletedSchema,
  ListMarketPlaceOfferCompleted,
  DetailMarketPlaceOffer,
  CreateCounterMarketPlaceOfferSchema,
  CreateCounterMarketPlaceOffer,
  AcceptMarketPlaceOfferSchema,
  AcceptMarketPlaceOffer
}