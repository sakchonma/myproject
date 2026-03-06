import {
  NextFunction,
  Request,
  Response
} from "express"
import Joi from "joi"
import validateRequest from "../../middlewares/validateRequest"
import {
  listOwnerMarketplaceCollection as listOwnerMarketplaceCollectionService,
  detailMarketplaceCollection as detailMarketplaceCollectionService,
  updateMarketplaceCollection as updateMarketplaceCollectionService,
  listItemCollection as listItemCollectionService,
  listMarketplaceCollection as listMarketplaceCollectionService
} from "../../services/marketplace/collection"
import {
  GLOBAL_MESSAGES
} from "../../consts/globalMessages"
import {
  loggerErrorApi
} from '../../middlewares/log'

const ListOwnerMarketplaceCollectionSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    page: Joi.number().empty("").allow(null),
    limit: Joi.number().empty("").allow(null),
  })

  validateRequest(req, next, schema)
}

const ListOwnerMarketplaceCollection = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const userId = user._id ? user._id : ""
  const address = user.address ? user.address : ""
  const {
    page,
    limit,
  } = req.body
  listOwnerMarketplaceCollectionService({
    userId,
    address,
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

const DetailMarketplaceCollection = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    slugname
  } = req.params
  detailMarketplaceCollectionService({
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

const UpdateMarketplaceCollectionSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    _id: Joi.string().required(),
    name: Joi.string().max(500).required(),
    description: Joi.string().max(1000).empty(''),
    logo: Joi.string().required(),
    banner: Joi.string(),
    tag: Joi.array(),
    newTag: Joi.array(),
    slugName: Joi.string().max(50).regex(/^[a-z0-9-]+$/).required()
  })

  validateRequest(req, next, schema)
}

const UpdateMarketplaceCollection = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const userId = user._id ? user._id : null
  const address = user.address ? user.address : null
  const {
    _id,
    name,
    description,
    logo,
    banner,
    tag,
    newTag,
    slugName
  } = req.body
  updateMarketplaceCollectionService({
    userId,
    address,
    _id,
    name,
    description,
    logo,
    banner,
    tag,
    newTag,
    slugName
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
    page: Joi.number().required(),
    limit: Joi.number().required()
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
  const userId = user._id ? user._id : ""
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
    userId,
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

const ListMarketplaceCollection = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  listMarketplaceCollectionService().then((result) => {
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
  ListOwnerMarketplaceCollectionSchema,
  ListOwnerMarketplaceCollection,
  DetailMarketplaceCollection,
  UpdateMarketplaceCollectionSchema,
  UpdateMarketplaceCollection,
  ListItemCollectionSchema,
  ListItemCollection,
  ListMarketplaceCollection
}