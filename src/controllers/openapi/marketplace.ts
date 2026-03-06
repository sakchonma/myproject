import {
  NextFunction,
  Request,
  Response
} from "express"
import Joi from "joi"
import validateRequest from "../../middlewares/validateRequest"
import {
  createItemSeller as createItemSellerService,
  listItemSellerActive as listItemSellerActiveService,
  detailMarketPlaceSell as detailMarketPlaceSellService,
  updateSellerItem as updateSellerItemService,
  cancelSellerItem as cancelSellerItemService,
  createMarketPlaceBuy as createMarketPlaceBuyService,
  createCounterSeller as createCounterSellerService,
  acceptMarketPlaceOffer as acceptMarketPlaceOfferService,
  createCounterBuyer as createCounterBuyerService,
  acceptBuyerOffer as acceptBuyerOfferService,
  updateMarketPlaceOffer as updateMarketPlaceOfferService,
  listMarketPlaceOfferReceived as listMarketPlaceOfferReceivedService,
  createMarketPlaceOffer as createMarketPlaceOfferService,
  listItemHistory as listItemHistoryService,
  listMarketPlaceOfferSend as listMarketPlaceOfferSendService,
  listMarketPlaceOfferCompleted as listMarketPlaceOfferCompletedService,
  listOwnerCollection as listOwnerCollectionService,
  listMarketPlaceHistoryBuy as listMarketPlaceHistoryBuyService,
  detailCollection as detailCollectionService,
  detailMarketPlaceOffer as detailMarketPlaceOfferService,
  listMarketPlaceSellHistory as listMarketPlaceSellHistoryService,
  listMarketPlaceOfferHistory as listMarketPlaceOfferHistoryService,
  listMarketplaceItemInventory as listMarketplaceItemInventoryService,
  listMarketPlaceOfferDetail as listMarketPlaceOfferDetailService,
  listItemCollection as listItemCollectionService,
  listMarketPlace as listMarketPlaceService
} from "../../services/openapi/marketplace"
import {
  GLOBAL_MESSAGES
} from "../../consts/globalMessages"
import {
  loggerErrorApi
} from '../../middlewares/log'
import {
  TYPE_SELL
} from '../../consts/marketplace'

const CreateItemSellerSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    chain: Joi.string().required(),
    contractAddress: Joi.string().required(),
    tokenStandard: Joi.string().required(),
    tokenId: Joi.string().max(200).required(),
    name: Joi.string().max(500).required(),
    description: Joi.string().max(1000).required(),
    urlImage: Joi.string().required(),
    tag: Joi.array().required(),
    typeSell: Joi.string().required(),
    txHash: Joi.string().required(),
    currencyDefault: Joi.string().required(),
    priceCurrency: Joi.string().regex(/^\d+(\.\d{1,8})?$/).required(),
    ending: Joi.number().when('typeSell', {
      is: TYPE_SELL[1],
      then: Joi.number().required().invalid(0),
      otherwise: Joi.number().allow(null),
    }),
    amount: Joi.number().required(),
    sellerAddress: Joi.string().required(),
  })

  validateRequest(req, next, schema)
}

const CreateItemSeller = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const {
    chain,
    contractAddress,
    tokenStandard,
    tokenId,
    name,
    description,
    urlImage,
    tag,
    typeSell,
    txHash,
    currencyDefault,
    priceCurrency,
    ending,
    amount,
    sellerAddress,
  } = req.body
  const userId = user._id
  const openApiId = user.openApiId
  const featureId = user.featureId
  const ipAddress = req.ip
  createItemSellerService({
    ipAddress,
    openApiId,
    userId,
    chain,
    contractAddress,
    tokenStandard,
    tokenId,
    name,
    description,
    urlImage,
    tag,
    typeSell,
    txHash,
    currencyDefault,
    priceCurrency,
    ending,
    amount,
    sellerAddress,
    featureId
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

const ListSellerItemActiveSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    sellerAddress: Joi.string().required(),
    search: Joi.string().empty(""),
    currencyDefault: Joi.string().empty(""),
    sort: Joi.string().empty(""),
    priceMin: Joi.string().empty(""),
    priceMax: Joi.string().empty(""),
    page: Joi.number().required(),
    limit: Joi.number().required()
  })

  validateRequest(req, next, schema)
}

const ListSellerItemActive = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const userId = user._id ? user._id : ""
  const {
    sellerAddress,
    search,
    currencyDefault,
    sort,
    priceMin,
    priceMax,
    page,
    limit
  } = req.body
  listItemSellerActiveService({
    userId,
    sellerAddress,
    search,
    currencyDefault,
    priceMin,
    priceMax,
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

const DetailMarketPlaceSellSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    address: Joi.string().required(),
    id: Joi.string().required(),
  })

  validateRequest(req, next, schema)
}

const DetailMarketPlaceSell = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const userId = user._id ? user._id : ""
  const {
    address,
    id
  } = req.body
  detailMarketPlaceSellService({
    userId,
    address,
    id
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

const UpdateSellerItemSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    sellerAddress: Joi.string().required(),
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

const UpdateSellerItem = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const userId = user._id ? user._id : ""
  const openApiId = user.openApiId ? user.openApiId : ""
  const ipAddress = req.ip
  const {
    sellerAddress,
    sellId,
    currencyDefault,
    priceCurrency,
    ending,
    txHashPrice,
    txHashTime
  } = req.body
  updateSellerItemService({
    userId,
    openApiId,
    sellerAddress,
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

const CancelSellerItemSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    sellerAddress: Joi.string().required(),
    sellId: Joi.string().required(),
    txHashCancel: Joi.string().required(),
  })

  validateRequest(req, next, schema)
}

const CancelSellerItem = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const userId = user._id ? user._id : ""
  const openApiId = user.openApiId ? user.openApiId : ""
  const ipAddress = req.ip
  const {
    sellerAddress,
    sellId,
    txHashCancel,
  } = req.body
  cancelSellerItemService({
    userId,
    openApiId,
    ipAddress,
    sellerAddress,
    sellId,
    txHashCancel,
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
    itemId: Joi.string().required(),
    buyerAddress: Joi.string().required(),
    sellId: Joi.string().required(),
    txHash: Joi.string().required(),
  })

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
  const userId = user._id ? user._id : ""
  const ipAddress = req.ip
  const {
    itemId,
    buyerAddress,
    sellId,
    txHash,
  } = req.body
  createMarketPlaceBuyService({
    userId,
    ipAddress,
    itemId,
    buyerAddress,
    sellId,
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

const CreateMarketPlaceOfferSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    itemId: Joi.string().required(),
    buyerAddress: Joi.string().required(),
    sellId: Joi.string().required(),
    priceOffer: Joi.string().required(),
  })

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
  const userId = user._id ? user._id : ""
  const ipAddress = req.ip
  const {
    itemId,
    buyerAddress,
    sellId,
    priceOffer,
  } = req.body
  createMarketPlaceOfferService({
    userId,
    ipAddress,
    itemId,
    buyerAddress,
    sellId,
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

const CreateCounterSellerSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    item: Joi.string().required(),
    sellerAddress: Joi.string().required(),
    buyerAddress: Joi.string().required(),
    sell: Joi.string().required(),
    priceCounter: Joi.string().regex(/^\d+(\.\d{1,8})?$/).required(),
    txHash: Joi.string().required()
  })

  validateRequest(req, next, schema)
}

const CreateCounterSeller = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const {
    item,
    txHash,
    sellerAddress,
    buyerAddress,
    sell,
    priceCounter
  } = req.body
  const ipAddress = req.ip
  createCounterSellerService({
    item,
    txHash,
    ipAddress,
    sell,
    priceCounter,
    buyerAddress,
    sellerAddress,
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
    item: Joi.string().required(),
    sellerAddress: Joi.string().required(),
    buyerAddress: Joi.string().required(),
    sell: Joi.string().required(),
    priceOffer: Joi.string().required(),
    txHash: Joi.string().required(),
  })

  validateRequest(req, next, schema)
}

const AcceptMarketPlaceOffer = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const ipAddress = req.ip
  const {
    item,
    sellerAddress,
    buyerAddress,
    sell,
    priceOffer,
    txHash,
  } = req.body
  acceptMarketPlaceOfferService({
    sellerAddress,
    buyerAddress,
    ipAddress,
    item,
    sell,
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

const CreateCounterBuyerSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    item: Joi.string().required(),
    buyerAddress: Joi.string().required(),
    sell: Joi.string().required(),
    priceCounter: Joi.string().regex(/^\d+(\.\d{1,8})?$/).required()
  }).or('item', 'bundle')

  validateRequest(req, next, schema)
}

const CreateCounterBuyer = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const ipAddress = req.ip
  const {
    item,
    buyerAddress,
    sell,
    priceCounter,
  } = req.body
  createCounterBuyerService({
    ipAddress,
    item,
    buyerAddress,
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

const AcceptBuyerOfferSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    offer: Joi.string().required(),
    buyerAddress: Joi.string().required(),
    txHash: Joi.string().required(),
  })

  validateRequest(req, next, schema)
}

const AcceptBuyerOffer = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const ipAddress = req.ip
  const {
    offer,
    txHash,
    buyerAddress
  } = req.body
  acceptBuyerOfferService({
    buyerAddress,
    ipAddress,
    offer,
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

const UpdateMarketPlaceOfferSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    buyerAddress: Joi.string().required(),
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
  const ipAddress = req.ip
  const {
    buyerAddress,
    offer,
    priceOffer,
  } = req.body
  updateMarketPlaceOfferService({
    buyerAddress,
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

const ListItemHistorySchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    chainName: Joi.string().required(),
    contractAddress: Joi.string().required(),
    tokenId: Joi.string().required(),
    page: Joi.number().min(1),
    limit: Joi.number().min(1).max(100)
  })

  validateRequest(req, next, schema)
}

const ListItemHistory = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const openApiUserId = user._id
  const {
    chainName,
    contractAddress,
    tokenId,
    page,
    limit
  } = req.body
  listItemHistoryService({
    openApiUserId,
    chainName,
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

const ListMarketPlaceOfferReceivedSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    search: Joi.string().empty(""),
    sort: Joi.string().empty(""),
    address: Joi.string().required(),
    page: Joi.number().min(1),
    limit: Joi.number().min(1).max(100)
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
  const openApiUserId = user._id
  const {
    address,
    search,
    sort,
    page,
    limit
  } = req.body
  listMarketPlaceOfferReceivedService({
    openApiUserId,
    address,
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
    address: Joi.string().required(),
    page: Joi.number().min(1),
    limit: Joi.number().min(1).max(100)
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
  const openApiUserId = user._id
  const {
    address,
    search,
    sort,
    page,
    limit
  } = req.body
  listMarketPlaceOfferSendService({
    openApiUserId,
    address,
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
    address: Joi.string().required(),
    page: Joi.number().min(1),
    limit: Joi.number().min(1).max(100)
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
  const openApiUserId = user._id
  const {
    address,
    search,
    sort,
    page,
    limit
  } = req.body
  listMarketPlaceOfferCompletedService({
    openApiUserId,
    address,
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
const ListOwnerCollectionSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    address: Joi.string().required(),
    page: Joi.number().min(1),
    limit: Joi.number().min(1).max(100)
  })

  validateRequest(req, next, schema)
}

const ListOwnerCollection = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const openApiUserId = user._id
  const {
    address,
    page,
    limit
  } = req.body
  listOwnerCollectionService({
    openApiUserId,
    address,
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
    status: Joi.string().empty(""),
    address: Joi.string().required(),
    page: Joi.number().min(1),
    limit: Joi.number().min(1).max(100)
  })

  validateRequest(req, next, schema)
}

const ListMarketPlaceHistoryBuy = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const openApiUserId = user._id
  const {
    address,
    status,
    page,
    limit
  } = req.body
  listMarketPlaceHistoryBuyService({
    openApiUserId,
    address,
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

const DetailMarketPlaceOffer = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const openApiUserId = user._id
  const itemId = req.params.itemId
  const buyerAddress = req.params.buyerAddress
  detailMarketPlaceOfferService({
    openApiUserId,
    itemId,
    buyerAddress,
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
    address: Joi.string().required(),
    page: Joi.number().min(1),
    limit: Joi.number().min(1).max(100),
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
  const openApiUserId = user._id
  const {
    address,
    status,
    page,
    limit
  } = req.body
  listMarketPlaceSellHistoryService({
    openApiUserId,
    address,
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

const ListMarketPlaceOfferHistorySchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    status: Joi.string().empty(""),
    address: Joi.string().required(),
    eventName: Joi.string().empty(""),
    page: Joi.number().min(1),
    limit: Joi.number().min(1).max(100)
  })

  validateRequest(req, next, schema)
}

const ListMarketPlaceOfferHistory = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const openApiUserId = user._id
  const {
    address,
    status,
    eventName,
    page,
    limit
  } = req.body
  listMarketPlaceOfferHistoryService({
    openApiUserId,
    address,
    status,
    eventName,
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

const ListMarketPlaceItemInventorySchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    search: Joi.string().empty(""),
    chain: Joi.string().empty(""),
    address: Joi.string().required(),
    sort: Joi.string().required(),
    page: Joi.number().min(1),
    limit: Joi.number().min(1).max(100)
  })

  validateRequest(req, next, schema)
}

const ListMarketPlaceItemInventory = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const openApiUserId = user._id
  const {
    search,
    chain,
    address,
    sort,
    page,
    limit
  } = req.body
  listMarketplaceItemInventoryService({
    openApiUserId,
    search,
    chain,
    address,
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

const ListMarketPlaceOfferDetailSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    item: Joi.string().required(),
    page: Joi.number().min(1),
    limit: Joi.number().min(1).max(100)
  })

  validateRequest(req, next, schema)
}

const ListMarketPlaceOfferDetail = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    item,
    page,
    limit
  } = req.body
  listMarketPlaceOfferDetailService({
    item,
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

const ListItemCollectionSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    search: Joi.string().empty(""),
    slugName: Joi.string().required(),
    sort: Joi.string().empty(""),
    priceMin: Joi.string().empty(""),
    priceMax: Joi.string().empty(""),
    currencyDefault: Joi.string().required(),
    chain: Joi.string().empty(""),
    tag: Joi.string().empty(""),
    page: Joi.number().min(1),
    limit: Joi.number().min(1).max(50)
  })

  validateRequest(req, next, schema)
}

const ListItemCollection = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const openApiUserId = user._id ? user._id : ""
  const {
    search,
    slugName,
    sort,
    priceMin,
    priceMax,
    currencyDefault,
    chain,
    tag,
    page,
    limit
  } = req.body
  listItemCollectionService({
    openApiUserId,
    search,
    slugName,
    sort,
    priceMin,
    priceMax,
    currencyDefault,
    chain,
    tag,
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

const DetailCollection = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const slugname = req.params.slugname
  detailCollectionService({
    slugname,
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

const ListMarketPlaceSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    search: Joi.string().empty(""),
    currencyDefault: Joi.string().required(),
    chain: Joi.string().empty(""),
    tag: Joi.string().empty(""),
    priceMin: Joi.string().empty(""),
    priceMax: Joi.string().empty(""),
    sort: Joi.string().empty(""),
    page: Joi.number().min(1),
    limit: Joi.number().min(1).max(50)
  })

  validateRequest(req, next, schema)
}

const ListMarketPlace = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const openApiUserId = user._id ? user._id : ""
  const {
    search,
    currencyDefault,
    chain,
    tag,
    priceMin,
    priceMax,
    sort,
    page,
    limit
  } = req.body
  listMarketPlaceService({
    openApiUserId,
    search,
    currencyDefault,
    chain,
    tag,
    priceMin,
    priceMax,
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
  CreateItemSellerSchema,
  CreateItemSeller,
  ListSellerItemActiveSchema,
  ListSellerItemActive,
  DetailMarketPlaceSellSchema,
  DetailMarketPlaceSell,
  UpdateSellerItemSchema,
  UpdateSellerItem,
  CancelSellerItemSchema,
  CancelSellerItem,
  CreateMarketPlaceBuySchema,
  CreateMarketPlaceBuy,
  CreateCounterSellerSchema,
  CreateCounterSeller,
  AcceptMarketPlaceOfferSchema,
  AcceptMarketPlaceOffer,
  CreateCounterBuyerSchema,
  CreateCounterBuyer,
  AcceptBuyerOfferSchema,
  AcceptBuyerOffer,
  UpdateMarketPlaceOfferSchema,
  UpdateMarketPlaceOffer,
  ListMarketPlaceOfferReceivedSchema,
  ListMarketPlaceOfferReceived,
  CreateMarketPlaceOfferSchema,
  CreateMarketPlaceOffer,
  ListItemHistorySchema,
  ListItemHistory,
  ListMarketPlaceOfferSendSchema,
  ListMarketPlaceOfferSend,
  ListMarketPlaceOfferCompletedSchema,
  ListMarketPlaceOfferCompleted,
  ListOwnerCollectionSchema,
  ListOwnerCollection,
  ListMarketPlaceHistoryBuySchema,
  ListMarketPlaceHistoryBuy,
  DetailCollection,
  DetailMarketPlaceOffer,
  ListMarketPlaceHistorySellSchema,
  ListMarketPlaceHistorySell,
  ListMarketPlaceOfferHistorySchema,
  ListMarketPlaceOfferHistory,
  ListMarketPlaceItemInventorySchema,
  ListMarketPlaceItemInventory,
  ListMarketPlaceOfferDetailSchema,
  ListMarketPlaceOfferDetail,
  ListItemCollectionSchema,
  ListItemCollection,
  ListMarketPlaceSchema,
  ListMarketPlace
}
