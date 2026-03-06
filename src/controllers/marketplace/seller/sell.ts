import {
  NextFunction,
  Request,
  Response
} from "express"
import Joi from "joi"
import validateRequest from "../../../middlewares/validateRequest"
import {
  updateMarketPlaceSell as updateMarketPlaceSellService,
  listSellMarketPlace as listSellMarketPlaceService,
  cancelMarketPlaceSell as cancelMarketPlaceSellService,
  createMarketPlaceSell as createMarketPlaceSellService,
  detailMarketPlaceSellAgain as detailMarketPlaceSellAgainService,
  listMarketPlaceSellExpire as listMarketPlaceSellExpireService,
  listMarketPlaceSellError as listMarketPlaceSellErrorService,
  detailMarketPlaceSellError as detailMarketPlaceSellErrorService
} from "../../../services/marketplace/seller/sell"
import {
  GLOBAL_MESSAGES
} from "../../../consts/globalMessages"
import {
  loggerErrorApi
} from '../../../middlewares/log'

const UpdateMarketPlaceSellSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    sellId: Joi.string().required(),
    currencyDefault: Joi.string().empty(""),
    priceCurrency: Joi.string().empty(""),
    ending: Joi.number(),
    txHashPrice: Joi.string().empty(""),
    txHashTime: Joi.string().empty("")
  }).and('priceCurrency', 'txHashPrice', 'currencyDefault')
    .and('ending', 'txHashTime')

  validateRequest(req, next, schema)
}

const UpdateMarketPlaceSell = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const userId = user._id ? user._id : ""
  const ipAddress = req.ip
  const {
    sellId,
    currencyDefault,
    priceCurrency,
    ending,
    txHashPrice,
    txHashTime
  } = req.body
  updateMarketPlaceSellService({
    userId,
    sellId,
    currencyDefault,
    priceCurrency,
    ending,
    txHashPrice,
    txHashTime,
    ipAddress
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

const ListSellMarketPlaceSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    search: Joi.string().empty(""),
    sort: Joi.string().empty(""),
    quantity: Joi.string().required(),
    currency: Joi.string().empty(""),
    priceMin: Joi.string().empty(""),
    priceMax: Joi.string().empty(""),
    page: Joi.number().required(),
    limit: Joi.number().required()
  })

  validateRequest(req, next, schema)
}

const ListSellMarketPlace = async (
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
    quantity,
    currency,
    priceMin,
    priceMax,
    page,
    limit
  } = req.body
  listSellMarketPlaceService({
    userId,
    search,
    sort,
    quantity,
    currency,
    priceMin,
    priceMax,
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

const CancelMarketPlaceSellSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    sellId: Joi.string().required(),
    txHashCancel: Joi.string().empty(""),
  })

  validateRequest(req, next, schema)
}

const CancelMarketPlaceSell = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const userId = user._id ? user._id : ""
  const ipAddress = req.ip
  const {
    sellId,
    txHashCancel,
  } = req.body
  cancelMarketPlaceSellService({
    userId,
    sellId,
    txHashCancel,
    ipAddress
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

const CreateMarketPlaceSellSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    typeSell: Joi.string(),
    txHash: Joi.string(),
    currencyDefault: Joi.string(),
    priceCurrency: Joi.string().regex(/^\d+(\.\d{1,8})?$/),
    ending: Joi.number().allow(null),
    bundle: Joi.string().empty("").allow(null),
    item: Joi.array()
  }).or('item', 'bundle')

  validateRequest(req, next, schema)
}

const CreateMarketPlaceSell = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const userId = user._id ? user._id : ""
  const ipAddress = req.ip
  const {
    typeSell,
    txHash,
    currencyDefault,
    priceCurrency,
    ending,
    bundle,
    item
  } = req.body
  createMarketPlaceSellService({
    userId,
    typeSell,
    txHash,
    currencyDefault,
    priceCurrency,
    ending,
    bundle,
    item,
    ipAddress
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

const DetailMarketPlaceSellAgain = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const userId = user._id ? user._id : null
  const id = req.params.id
  const isBundle = req.params.isBundle
  detailMarketPlaceSellAgainService({
    userId,
    id,
    isBundle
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

const ListMarketPlaceSellExpireSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    search: Joi.string().empty(""),
    type: Joi.string().empty(""),
    sort: Joi.string().empty(""),
    page: Joi.number().required(),
    limit: Joi.number().required()
  })

  validateRequest(req, next, schema)
}

const ListMarketPlaceSellExpire = async (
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
    type,
    sort,
    page,
    limit
  } = req.body
  listMarketPlaceSellExpireService({
    userId,
    search,
    type,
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

const ListMarketPlaceSellErrorSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    search: Joi.string().empty(""),
    type: Joi.string().empty(""),
    sort: Joi.string().empty(""),
    page: Joi.number().required(),
    limit: Joi.number().required()
  })

  validateRequest(req, next, schema)
}

const ListMarketPlaceSellError = async (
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
    type,
    sort,
    page,
    limit
  } = req.body
  listMarketPlaceSellErrorService({
    userId,
    search,
    type,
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

const DetailMarketPlaceSellError = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const userId = user._id ? user._id : null
  const id = req.params.id
  const isBundle = req.params.isBundle
  detailMarketPlaceSellErrorService({
    userId,
    id,
    isBundle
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
  UpdateMarketPlaceSellSchema,
  UpdateMarketPlaceSell,
  ListSellMarketPlaceSchema,
  ListSellMarketPlace,
  CancelMarketPlaceSellSchema,
  CancelMarketPlaceSell,
  CreateMarketPlaceSellSchema,
  CreateMarketPlaceSell,
  DetailMarketPlaceSellAgain,
  ListMarketPlaceSellExpireSchema,
  ListMarketPlaceSellExpire,
  ListMarketPlaceSellErrorSchema,
  ListMarketPlaceSellError,
  DetailMarketPlaceSellError
}