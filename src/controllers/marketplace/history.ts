import {
  NextFunction,
  Request,
  Response
} from "express"
import Joi from "joi"
import validateRequest from "../../middlewares/validateRequest"
import {
  listMarketPlaceHistory as listMarketPlaceHistoryService,
  listEventMarketPlaceHistory as listEventMarketPlaceHistoryService,
  listOwnerMarketPlaceHistory as listOwnerMarketPlaceHistoryService,
  listMarketPlaceHistoryBuyAndSell as listMarketPlaceHistoryBuyAndSellService,
  listMarketPlaceItemHistoryTransfer as listMarketPlaceItemHistoryTransferService,
  listMarketPlaceHistoryBuy as listMarketPlaceHistoryBuyService,
  listMarketPlaceSellHistory as listMarketPlaceSellHistoryService,
  listMarketPlaceOfferHistory as listMarketPlaceOfferHistoryService
} from "../../services/marketplace/history"
import {
  GLOBAL_MESSAGES
} from "../../consts/globalMessages"
import {
  loggerErrorApi
} from '../../middlewares/log'

const ListMarketPlaceHistorySchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    item: Joi.string().empty(""),
    bundle: Joi.string().empty(""),
  }).or('item', 'bundle')

  validateRequest(req, next, schema)
}

const ListMarketPlaceHistory = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    item,
    bundle
  } = req.body
  listMarketPlaceHistoryService({
    item,
    bundle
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

const ListEventMarketPlaceHistorySchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    eventId: Joi.string().required(),
    status: Joi.string().empty("").allow(null),
    page: Joi.number().required(),
    limit: Joi.number().required(),
  })

  validateRequest(req, next, schema)
}

const ListEventMarketPlaceHistory = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const userId = user._id ? user._id : null
  const {
    eventId,
    status,
    page,
    limit
  } = req.body
  listEventMarketPlaceHistoryService({
    userId,
    eventId,
    status,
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

const ListOwnerMarketPlaceHistorySchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    search: Joi.string().empty(""),
    eventId: Joi.string().empty(""),
    status: Joi.string().empty(""),
    page: Joi.number().required(),
    limit: Joi.number().required(),
  })

  validateRequest(req, next, schema)
}

const ListOwnerMarketPlaceHistory = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const userId = user._id ? user._id : null
  const {
    search,
    eventId,
    status,
    page,
    limit
  } = req.body
  listOwnerMarketPlaceHistoryService({
    userId,
    search,
    eventId,
    status,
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

const ListMarketPlaceHistoryBuyAndSellSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    search: Joi.string().empty(""),
    page: Joi.number().required(),
    limit: Joi.number().required(),
  })

  validateRequest(req, next, schema)
}

const ListMarketPlaceHistoryBuyAndSell = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const userId = user._id ? user._id : null
  const {
    search,
    page,
    limit
  } = req.body
  listMarketPlaceHistoryBuyAndSellService({
    userId,
    search,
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

const ListMarketPlaceHistoryItemTransferSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    page: Joi.number().min(1).required(),
    limit: Joi.number().min(1).required(),
  })

  validateRequest(req, next, schema)
}

const ListMarketPlaceHistoryItemTransfer = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    contractAddress,
    tokenId
  } = req.params
  const {
    page,
    limit
  } = req.body
  listMarketPlaceItemHistoryTransferService({
    contractAddress,
    tokenId,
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

const ListMarketPlaceHistoryBuySchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    status: Joi.string().empty("").allow(null),
    page: Joi.number().min(1).required(),
    limit: Joi.number().min(1).required(),
  })

  validateRequest(req, next, schema)
}

const ListMarketPlaceHistoryBuy = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    status,
    page,
    limit
  } = req.body
  listMarketPlaceHistoryBuyService({
    status,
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

const ListMarketPlaceHistorySellSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    status: Joi.string().empty("").allow(null),
    page: Joi.number().min(1).required(),
    limit: Joi.number().min(1).required(),
  })

  validateRequest(req, next, schema)
}

const ListMarketPlaceHistorySell = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const userId = user._id ? user._id : null
  const {
    status,
    page,
    limit
  } = req.body
  listMarketPlaceSellHistoryService({
    userId,
    status,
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

const ListMarketPlaceHistoryOfferSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    status: Joi.string().empty("").allow(null),
    eventId: Joi.string().empty("").allow(null),
    page: Joi.number().min(1).required(),
    limit: Joi.number().min(1).required(),
  })

  validateRequest(req, next, schema)
}

const ListMarketPlaceHistoryOffer = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const userId = user._id ? user._id : null
  const {
    status,
    eventId,
    page,
    limit
  } = req.body
  listMarketPlaceOfferHistoryService({
    userId,
    status,
    eventId,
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
  ListMarketPlaceHistorySchema,
  ListMarketPlaceHistory,
  ListEventMarketPlaceHistorySchema,
  ListEventMarketPlaceHistory,
  ListOwnerMarketPlaceHistorySchema,
  ListOwnerMarketPlaceHistory,
  ListMarketPlaceHistoryBuyAndSellSchema,
  ListMarketPlaceHistoryBuyAndSell,
  ListMarketPlaceHistoryItemTransferSchema,
  ListMarketPlaceHistoryItemTransfer,
  ListMarketPlaceHistoryBuySchema,
  ListMarketPlaceHistoryBuy,
  ListMarketPlaceHistorySellSchema,
  ListMarketPlaceHistorySell,
  ListMarketPlaceHistoryOfferSchema,
  ListMarketPlaceHistoryOffer
}