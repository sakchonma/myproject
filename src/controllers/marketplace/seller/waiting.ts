import {
  NextFunction,
  Request,
  Response
} from "express"
import Joi from "joi"
import validateRequest from "../../../middlewares/validateRequest"
import {
  createMarketPlaceItem as createMarketPlaceItemService,
  createMarketPlaceBundle as createMarketPlaceBundleService,
  updateMarketPlaceItem as updateMarketPlaceItemService,
  updateMarketPlaceBundle as updateMarketPlaceBundleService,
  listMarketPlaceItem as listMarketPlaceItemService,
  deleteMarketPlaceBundle as deleteMarketPlaceBundleService,
  deleteMarketPlaceItem as deleteMarketPlaceItemService,
  listMarketPlaceBundle as listMarketPlaceBundleService,
  listMarketPlaceSellActive as listMarketPlaceSellActiveService,
  listMarketPlaceSellInActive as listMarketPlaceSellInActiveService,
  detailSellMarketPlace as detailSellMarketPlaceService,
  listMarketPlaceItemForBundle as listMarketPlaceItemForBundleService,
} from "../../../services/marketplace/seller/waiting"
import {
  GLOBAL_MESSAGES
} from "../../../consts/globalMessages"
import {
  loggerErrorApi
} from '../../../middlewares/log'

const CreateMarketPlaceItemSchema = (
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
    description: Joi.string().max(10000).empty(""),
    urlImage: Joi.string().empty(""),
    tag: Joi.array(),
    newTag: Joi.array(),
  })

  validateRequest(req, next, schema)
}

const CreateMarketPlaceItem = async (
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
    chain,
    contractAddress,
    tokenStandard,
    tokenId,
    name,
    description,
    urlImage,
    tag,
    newTag
  } = req.body
  createMarketPlaceItemService({
    userId,
    ipAddress,
    chain,
    contractAddress,
    tokenStandard,
    tokenId,
    name,
    description,
    urlImage,
    tag,
    newTag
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

const CreateMarketPlaceBundleSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    id: Joi.array().items(Joi.string().trim().required()).required(),
    image: Joi.array().items(Joi.string().trim().required()).required(),
    name: Joi.string().trim().max(250).required(),
    description: Joi.string().trim().max(500).required(),
  })

  validateRequest(req, next, schema)
}

const CreateMarketPlaceBundle = async (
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
    id,
    image,
    name,
    description
  } = req.body
  createMarketPlaceBundleService({
    userId,
    id,
    image,
    name,
    description,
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

const UpdateMarketPlaceItemSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    item: Joi.string().empty(""),
    bundle: Joi.string().empty(""),
    tag: Joi.array(),
    newTag: Joi.array(),
  }).or('item', 'bundle')

  validateRequest(req, next, schema)
}

const UpdateMarketPlaceItem = async (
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
    item,
    tag,
    bundle,
    newTag,
  } = req.body
  updateMarketPlaceItemService({
    userId,
    item,
    bundle,
    tag,
    newTag,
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

const UpdateMarketPlaceBundleSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    id: Joi.string().required(),
    item: Joi.array(),
    name: Joi.string().max(250),
    description: Joi.string().max(500),
    image: Joi.array(),
  })

  validateRequest(req, next, schema)
}

const UpdateMarketPlaceBundle = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const userId = user._id ? user._id : ""
  const {
    id,
    item,
    name,
    description,
    image
  } = req.body
  updateMarketPlaceBundleService({
    userId,
    id,
    item,
    name,
    description,
    image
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

const ListMarketPlaceItemSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    search: Joi.string().empty(""),
    sort: Joi.string().empty(""),
    isActive: Joi.boolean().empty("").allow(null),
    chain: Joi.string().empty(""),
    page: Joi.number().required(),
    limit: Joi.number().required()
  })

  validateRequest(req, next, schema)
}

const ListMarketPlaceItem = async (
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
    isActive,
    chain,
    page,
    limit
  } = req.body
  listMarketPlaceItemService({
    userId,
    search,
    sort,
    isActive,
    chain,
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

const DeleteMarketPlaceBundle = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const userId = user._id ? user._id : ""
  const id = req.params.id
  const ipAddress = req.ip
  deleteMarketPlaceBundleService({
    userId,
    id,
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

const DeleteMarketPlaceItemSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    item: Joi.array().required()
  })

  validateRequest(req, next, schema)
}

const DeleteMarketPlaceItem = async (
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
    item
  } = req.body
  deleteMarketPlaceItemService({
    userId,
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

const ListMarketPlaceBundleSchema = (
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

const ListMarketPlaceBundle = async (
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
  listMarketPlaceBundleService({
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

const ListMarketPlaceSellActiveSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    search: Joi.string().empty(""),
    currencyDefault: Joi.string().empty(""),
    type: Joi.string().empty(""),
    sort: Joi.string().empty(""),
    priceMin: Joi.string().empty(""),
    priceMax: Joi.string().empty(""),
    page: Joi.number().required(),
    limit: Joi.number().required()
  })

  validateRequest(req, next, schema)
}

const ListMarketPlaceSellActive = async (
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
    currencyDefault,
    type,
    sort,
    priceMin,
    priceMax,
    page,
    limit
  } = req.body
  listMarketPlaceSellActiveService({
    userId,
    search,
    currencyDefault,
    type,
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

const ListMarketPlaceSellInActiveSchema = (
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

const ListMarketPlaceSellInActive = async (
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
  listMarketPlaceSellInActiveService({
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

const DetailSellMarketPlace = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const userId = user._id ? user._id : ""
  const id = req.params.id
  const isBundle = req.params.isBundle
  detailSellMarketPlaceService({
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

const ListMarketPlaceItemForBundleSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    page: Joi.number().required(),
    limit: Joi.number().required()
  })

  validateRequest(req, next, schema)
}

const ListMarketPlaceItemForBundle = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const userId = user._id ? user._id : ""
  const {
    page,
    limit
  } = req.body
  listMarketPlaceItemForBundleService({
    userId,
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
  CreateMarketPlaceItemSchema,
  CreateMarketPlaceItem,
  CreateMarketPlaceBundleSchema,
  CreateMarketPlaceBundle,
  UpdateMarketPlaceItemSchema,
  UpdateMarketPlaceItem,
  UpdateMarketPlaceBundleSchema,
  UpdateMarketPlaceBundle,
  ListMarketPlaceItemSchema,
  ListMarketPlaceItem,
  DeleteMarketPlaceBundle,
  DeleteMarketPlaceItemSchema,
  DeleteMarketPlaceItem,
  ListMarketPlaceBundleSchema,
  ListMarketPlaceBundle,
  ListMarketPlaceSellActiveSchema,
  ListMarketPlaceSellActive,
  ListMarketPlaceSellInActiveSchema,
  ListMarketPlaceSellInActive,
  DetailSellMarketPlace,
  ListMarketPlaceItemForBundleSchema,
  ListMarketPlaceItemForBundle,
}