import {
  NextFunction,
  Request,
  Response
} from "express"
import Joi from "joi"
import validateRequest from "../../middlewares/validateRequest"
import {
  listMarketPlace as listMarketPlaceService,
  detailMarketPlaceSell as detailMarketPlaceSellService,
  createMarketPlaceBuy as createMarketPlaceBuyService,
  createCounterMarketPlaceOffer as createCounterMarketPlaceOfferService,
  createMarketPlaceOffer as createMarketPlaceOfferService,
  acceptMarketPlaceOffer as acceptMarketPlaceOfferService,
  updateMarketPlaceOffer as updateMarketPlaceOfferService,
  listRandomMarketPlace as listRandomMarketPlaceService,
  detailMarketPlaceOfferList as detailMarketPlaceOfferListService,
} from "../../services/marketplace/buyer/home"
import {
  GLOBAL_MESSAGES
} from "../../consts/globalMessages"
import {
  loggerErrorApi
} from '../../middlewares/log'

const ListMarketPlaceSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    search: Joi.string().empty("").allow(null),
    sort: Joi.string().empty("").allow(null),
    priceMin: Joi.string().empty("").allow(null),
    priceMax: Joi.string().empty("").allow(null),
    type: Joi.string().empty("").allow(null),
    currencyDefault: Joi.string().empty("").allow(null),
    buy: Joi.string().empty("").allow(null),
    category: Joi.string().empty("").allow(null),
    chain: Joi.array().empty("").allow(null),
    page: Joi.number().required(),
    limit: Joi.number().required(),
  })

  validateRequest(req, next, schema)
}

const ListMarketPlace = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    search,
    sort,
    priceMin,
    priceMax,
    type,
    currencyDefault,
    buy,
    category,
    chain,
    page,
    limit,
  } = req.body
  listMarketPlaceService({
    search,
    sort,
    priceMin,
    priceMax,
    type,
    currencyDefault,
    buy,
    category,
    chain,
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

const DetailMarketPlaceSell = async (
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
  detailMarketPlaceSellService({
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

const CreateMarketPlaceBuySchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    item: Joi.string().empty(""),
    bundle: Joi.string().empty(""),
    sellId: Joi.string().required(),
    txHash: Joi.string().empty(""),
  }).or('item', 'bundle')

  validateRequest(req, next, schema)
}

const CreateMarketPlaceBuy = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  const userId = user._id ? user._id : null
  const ipAddress = req.ip
  const {
    item,
    bundle,
    sellId,
    txHash
  } = req.body
  createMarketPlaceBuyService({
    address,
    ipAddress,
    userId,
    item,
    bundle,
    sellId,
    txHash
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
    priceCounter: Joi.string().required(),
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
    priceCounter,
  } = req.body
  createCounterMarketPlaceOfferService({
    userId,
    ipAddress,
    item,
    bundle,
    sell,
    priceCounter,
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

const CreateMarketPlaceOfferSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    item: Joi.string().empty(""),
    bundle: Joi.string().empty(""),
    sell: Joi.string().required(),
    priceOffer: Joi.string().required(),
  }).or('item', 'bundle')

  validateRequest(req, next, schema)
}

const CreateMarketPlaceOffer = async (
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
    priceOffer,
  } = req.body
  createMarketPlaceOfferService({
    userId,
    ipAddress,
    item,
    bundle,
    sell,
    priceOffer,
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
    offer: Joi.string().required(),
    txHashOffer: Joi.string().required(),
  })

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
    offer,
    txHashOffer,
  } = req.body
  acceptMarketPlaceOfferService({
    userId,
    ipAddress,
    offer,
    txHashOffer,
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

const UpdateMarketPlaceOfferSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    offer: Joi.string().required(),
    priceOffer: Joi.string().required(),
  })

  validateRequest(req, next, schema)
}

const UpdateMarketPlaceOffer = async (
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
    offer,
    priceOffer,
  } = req.body
  updateMarketPlaceOfferService({
    userId,
    ipAddress,
    offer,
    priceOffer,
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

const DetailMarketPlaceOfferListSchema = (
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

const DetailMarketPlaceOfferList = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const itemOrBundelId = req.params.id
  const isBundle = req.params.isBundle
  const {
    page,
    limit,
  } = req.body
  detailMarketPlaceOfferListService({
    itemOrBundelId,
    isBundle,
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
const ListRandomMarketPlaceSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    limit: Joi.number().required(),
  })

  validateRequest(req, next, schema)
}

const ListRandomMarketPlace = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    limit,
  } = req.body
  listRandomMarketPlaceService({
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

export {
  ListMarketPlaceSchema,
  ListMarketPlace,
  DetailMarketPlaceSell,
  CreateMarketPlaceBuySchema,
  CreateMarketPlaceBuy,
  CreateCounterMarketPlaceOfferSchema,
  CreateCounterMarketPlaceOffer,
  CreateMarketPlaceOfferSchema,
  CreateMarketPlaceOffer,
  AcceptMarketPlaceOfferSchema,
  AcceptMarketPlaceOffer,
  UpdateMarketPlaceOfferSchema,
  UpdateMarketPlaceOffer,
  ListRandomMarketPlaceSchema,
  ListRandomMarketPlace,
  DetailMarketPlaceOfferListSchema,
  DetailMarketPlaceOfferList
}