import {
  NextFunction,
  Request,
  Response
} from "express"
import Joi from "joi"
import validateRequest from "../../middlewares/validateRequest"
import {
  listMarketplacePurchaseOrder as listMarketplacePurchaseOrderService,
  createMarketplacePurchase as createMarketplacePurchaseService,
  listPopularMarketplacePurchaseItem as listPopularMarketplacePurchaseItemService,
  listMarketplacePurchaseRecently as listMarketplacePurchaseRecentlyService,
  listMyOrderMarketplacePurchaseItem as listMyOrderMarketplacePurchaseItemService,
  listMarketplacePurchaseComplete as listMarketplacePurchaseCompleteService,
  detailOwnerMarketplacePurchaseItem as detailOwnerMarketplacePurchaseItemService,
  detailCompleteMarketplacePurchase as detailCompleteMarketplacePurchaseService,
} from "../../services/marketplace/purchase"
import {
  GLOBAL_MESSAGES
} from "../../consts/globalMessages"
import {
  loggerErrorApi
} from '../../middlewares/log'

const ListMarketplacePurchaseOrderSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    search: Joi.string().empty(""),
    page: Joi.number().required(),
    limit: Joi.number().required()
  })

  validateRequest(req, next, schema)
}

const ListMarketplacePurchaseOrder = async (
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
    page,
    limit
  } = req.body
  listMarketplacePurchaseOrderService({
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

const CreateMarketplacePurchaseSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    address: Joi.string().empty(""),
    tokenStandard: Joi.string().empty(""),
    tokenId: Joi.string().empty(""),
    name: Joi.string().empty(""),
    currency: Joi.string().required(),
    chain: Joi.string().required(),
    price: Joi.string().required(),
    amount: Joi.number().required(),
    category: Joi.array().required(),
    image: Joi.string().required(),
  })

  validateRequest(req, next, schema)
}

const CreateMarketplacePurchase = async (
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
    tokenStandard,
    tokenId,
    name,
    currency,
    chain,
    price,
    amount,
    category,
    image,
  } = req.body
  createMarketplacePurchaseService({
    userId,
    address,
    tokenStandard,
    tokenId,
    name,
    currency,
    chain,
    price,
    amount,
    category,
    image,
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

const ListPopularMarketplacePurchaseItemSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    search: Joi.string().empty(""),
    page: Joi.number().required(),
    limit: Joi.number().required()
  })

  validateRequest(req, next, schema)
}

const ListPopularMarketplacePurchaseItem = async (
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
    page,
    limit
  } = req.body
  listPopularMarketplacePurchaseItemService({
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

const ListMarketplacePurchaseRecentlySchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    search: Joi.string().empty(""),
    page: Joi.number().required(),
    limit: Joi.number().required()
  })

  validateRequest(req, next, schema)
}

const ListMarketplacePurchaseRecently = async (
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
    page,
    limit
  } = req.body
  listMarketplacePurchaseRecentlyService({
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

const ListMyOrderMarketplacePurchaseItemSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    search: Joi.string().empty(""),
    page: Joi.number().required(),
    limit: Joi.number().required()
  })

  validateRequest(req, next, schema)
}

const ListMyOrderMarketplacePurchaseItem = async (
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
    page,
    limit
  } = req.body
  listMyOrderMarketplacePurchaseItemService({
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

const ListMarketplacePurchaseCompleteSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    search: Joi.string().empty(""),
    page: Joi.number().required(),
    limit: Joi.number().required()
  })

  validateRequest(req, next, schema)
}

const ListMarketplacePurchaseComplete = async (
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
    page,
    limit
  } = req.body
  listMarketplacePurchaseCompleteService({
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

const DetailCompleteMarketplacePurchaseSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    purchaseOrderId: Joi.string().required(),
  })

  validateRequest(req, next, schema)
}

const DetailCompleteMarketplacePurchase = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const userId = user._id ? user._id : ""
  const {
    purchaseOrderId,
  } = req.body
  detailCompleteMarketplacePurchaseService({
    userId,
    purchaseOrderId,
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

const DetailOwnerMarketplacePurchaseItemSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    purchaseItemId: Joi.string().required(),
  })

  validateRequest(req, next, schema)
}

const DetailOwnerMarketplacePurchaseItem = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const userId = user._id ? user._id : ""
  const {
    purchaseItemId,
  } = req.body
  detailOwnerMarketplacePurchaseItemService({
    userId,
    purchaseItemId,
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
  ListMarketplacePurchaseOrderSchema,
  ListMarketplacePurchaseOrder,
  CreateMarketplacePurchaseSchema,
  CreateMarketplacePurchase,
  ListPopularMarketplacePurchaseItemSchema,
  ListPopularMarketplacePurchaseItem,
  ListMarketplacePurchaseRecentlySchema,
  ListMarketplacePurchaseRecently,
  ListMyOrderMarketplacePurchaseItemSchema,
  ListMyOrderMarketplacePurchaseItem,
  ListMarketplacePurchaseCompleteSchema,
  ListMarketplacePurchaseComplete,
  DetailCompleteMarketplacePurchaseSchema,
  DetailCompleteMarketplacePurchase,
  DetailOwnerMarketplacePurchaseItemSchema,
  DetailOwnerMarketplacePurchaseItem,
}