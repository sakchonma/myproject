import {
  NextFunction,
  Request,
  Response
} from "express"
import Joi from "joi"
import validateRequest from "../middlewares/validateRequest"
import {
  createGacha as createGachaService,
  addGachaItemSet as addGachaItemSetService,
  removeGachaItemSet as removeGachaItemSetService,
  listGacha as listGachaService,
  createGachaPurchase as createGachaPurchaseService,
  claimGachaItemSet as claimGachaItemSetService,
  gachaDetail as GachaDetailService,
  gachaOwnerDetail as gachaOwnerDetailService,
  listBoughtGacha as listBoughtGachaService,
  updateGacha as updateGachaService,
  listOwnerGacha as listOwnerGachaService,
  activeGacha as activeGachaService,
  editTitleItemSet as editTitleItemSetService,
  gachaPurchaseDetail as gachaPurchaseDetailService,
  randomGacha as randomGachaService,
  deleteGacha as deleteGachaService,
  listItemSetByGachaId as listItemSetByGachaIdService,
  listItemSet as listItemSetService
} from "../services/gacha"
import {
  GLOBAL_MESSAGES
} from "../consts/globalMessages"
import {
  loggerErrorApi
} from '../middlewares/log'

const CreateGachaItemSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    itemAddress: Joi.string().required(),
    itemTokenId: Joi.number().required(),
    itemAmount: Joi.number().required(),
    nftType: Joi.string().required()
  })

  validateRequest(req, next, schema)
}

const CreateGachaSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    gachaName: Joi.string().max(50).required(),
    description: Joi.string().max(150).empty(''),
    price: Joi.number().strict().required(),
    currency: Joi.string().required(),
    bannerImg: Joi.string().pattern(new RegExp("^.*\.(jpeg|png|jpg)$")).empty('').messages({
      "string.pattern.base": "bannerImg must be a jpeg or png format.",
    }),
    thumbnail: Joi.string().pattern(new RegExp("^.*\.(jpeg|png|jpg)$")).empty('').messages({
      "string.pattern.base": "thumbnail must be a jpeg or png format.",
    }),
    status: Joi.string().required(),
    active: Joi.boolean().required(),
    txHash: Joi.string().empty('').allow(null),
    items: Joi.array().items(
      Joi.object().keys({
        title: Joi.string().required(),
        items: Joi.array().items(
          Joi.object().keys({
            image: Joi.string().empty(''),
            itemAddress: Joi.string().required(),
            itemTokenId: Joi.string().required(),
            itemAmount: Joi.number().required(),
            nftType: Joi.string().required(),
            description: Joi.string().required(),
            external_url: Joi.string().required(),
            name: Joi.string().required(),
            attributes: Joi.array().required(),
          })
        )
      })
    )
  })

  validateRequest(req, next, schema)
}

const CreateGacha = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    gachaName,
    description,
    bannerImg,
    items,
    price,
    currency,
    thumbnail,
    active,
    status,
    txHash
  } = req.body

  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  createGachaService({
    address,
    items,
    price,
    currency,
    gachaName,
    description,
    bannerImg,
    thumbnail,
    active,
    status,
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

const AddGachaItemSetSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    gachaId: Joi.string().required(),
    txHashAdd: Joi.string().empty('').allow(null),
    items: Joi.array().items(
      Joi.object().keys({
        title: Joi.string().required(),
        itemsetId: Joi.string().empty('').allow(null),
        items: Joi.array().items(
          Joi.object().keys({
            image: Joi.string().empty(''),
            itemAddress: Joi.string().required(),
            itemTokenId: Joi.string().required(),
            itemAmount: Joi.number().required(),
            nftType: Joi.string().required(),
            description: Joi.string().required(),
            external_url: Joi.string().required(),
            name: Joi.string().required(),
            attributes: Joi.array().required(),
          })
        )
      })
    ).required()
  })

  validateRequest(req, next, schema)
}

const AddGachaItemSet = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    gachaId,
    txHashAdd,
    items,
  } = req.body

  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  addGachaItemSetService({
    address,
    gachaId,
    txHashAdd,
    items,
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

const RemoveGachaItemSetSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    gachaId: Joi.string().required(),
    itemSetId: Joi.string().required(),
    txHashRemove: Joi.string().empty('').allow(null),
  })

  validateRequest(req, next, schema)
}

const RemoveGachaItemSet = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    gachaId,
    itemSetId,
    txHashRemove
  } = req.body

  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  removeGachaItemSetService({
    address,
    gachaId,
    itemSetId,
    txHashRemove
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

const ListGachaSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    page: Joi.number().required(),
    limit: Joi.number().required(),
    sort: Joi.string().empty(""),
    gachaName: Joi.string().empty(""),
    sortAsc: Joi.boolean().empty()
  })

  validateRequest(req, next, schema)
}

const ListGacha = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    page,
    limit,
    sort,
    gachaName,
    sortAsc
  } = req.body

  listGachaService({
    page,
    limit,
    sort,
    gachaName,
    sortAsc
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

const CreateGachaPurchaseSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    txHash: Joi.string().empty('').allow(null),
    gachaId: Joi.string().required()
  })

  validateRequest(req, next, schema)
}

const CreateGachaPurchase = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    txHash,
    gachaId,
  } = req.body
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  createGachaPurchaseService({
    address,
    txHash,
    gachaId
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

const ClaimGachaItemSetSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    requestId: Joi.string().required(),
    gachaId: Joi.string().required(),
    txHash: Joi.string().required()
  })

  validateRequest(req, next, schema)
}

const ClaimGachaItemSet = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    requestId,
    gachaId,
    txHash
  } = req.body
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  claimGachaItemSetService({
    address,
    requestId,
    gachaId,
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
const GachaDetail = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    gachaId
  } = req.params
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  GachaDetailService({
    gachaId,
    address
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

const ListBoughtGachaSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    page: Joi.number().required(),
    limit: Joi.number().required(),
    sort: Joi.string().empty(""),
    sortAsc: Joi.boolean().empty()
  })

  validateRequest(req, next, schema)
}
const ListBoughtGacha = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    page,
    limit,
    sort,
    sortAsc
  } = req.body
  const {
    user
  }: any = req
  const userId = user._id
  listBoughtGachaService({
    page,
    limit,
    sort,
    userId,
    sortAsc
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

const UpdateGachaSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    gachaId: Joi.string().required(),
    gachaName: Joi.string().max(50).required(),
    description: Joi.string().max(150).empty(''),
    currency: Joi.string().required(),
    price: Joi.number().strict().required(),
    bannerImg: Joi.string().pattern(new RegExp("^.*\.(jpeg|png|jpg)$")).empty('').messages({
      "string.pattern.base": "bannerImg must be a jpeg or png format.",
    }),
    thumbnail: Joi.string().pattern(new RegExp("^.*\.(jpeg|png|jpg)$")).empty('').messages({
      "string.pattern.base": "thumbnail must be a jpeg or png format.",
    }),
    txHash: Joi.string().empty('').allow(null),
    status: Joi.string().required(),
    active: Joi.boolean().required(),
  })

  validateRequest(req, next, schema)
}

const UpdateGacha = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    gachaId,
    gachaName,
    description,
    bannerImg,
    price,
    currency,
    thumbnail,
    status,
    active,
    txHash
  } = req.body

  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  updateGachaService({
    gachaId,
    address,
    currency,
    price,
    gachaName,
    description,
    bannerImg,
    thumbnail,
    status,
    active,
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

const ListOwnerGachaSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    page: Joi.number().required(),
    limit: Joi.number().required(),
    sort: Joi.string().empty(""),
    sortAsc: Joi.boolean().empty()
  })

  validateRequest(req, next, schema)
}

const ListOwnerGacha = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    page,
    limit,
    sort,
    sortAsc
  } = req.body

  const {
    user
  }: any = req
  const address = user.address ? user.address : ""

  listOwnerGachaService({
    page,
    limit,
    sort,
    address,
    sortAsc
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

const EditTitleItemSetSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    itemSetId: Joi.string().required(),
    title: Joi.string().required(),
  })

  validateRequest(req, next, schema)
}

const EditTitleItemSet = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    itemSetId,
    title
  } = req.body

  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  editTitleItemSetService({
    itemSetId,
    address,
    title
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

const ActiveGachaSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    gachaId: Joi.string().required(),
    active: Joi.boolean().required(),
  })

  validateRequest(req, next, schema)
}

const ActiveGacha = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    gachaId,
    active
  } = req.body

  const {
    user
  }: any = req
  const userId = user._id
  activeGachaService({
    gachaId,
    userId,
    active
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

const GachaOwnerDetail = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    gachaId
  } = req.params
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  gachaOwnerDetailService({
    gachaId,
    address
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

const GachaPurchaseDetail = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    purchaseId
  } = req.params
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  gachaPurchaseDetailService({
    purchaseId,
    address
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

const RandomGacha = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  randomGachaService().then((result) => {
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

const DeleteGachaSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    gachaId: Joi.string().required()
  })

  validateRequest(req, next, schema)
}

const DeleteGacha = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    gachaId,
  } = req.body
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  deleteGachaService({
    address,
    gachaId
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

const ListItemSetByGachaId = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    gachaId
  } = req.params
  const {
    user
  }: any = req
  const userId = user._id ? user._id : null
  listItemSetByGachaIdService({
    userId,
    gachaId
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

const ListItemSetSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    gachaId: Joi.string().required(),
    itemSetId: Joi.string().empty("").allow(null),
    filterBy: Joi.string().empty(""),
    page: Joi.number().required(),
    limit: Joi.number().required(),
    sort: Joi.string().empty(""),
    sortAsc: Joi.boolean().empty()
  })

  validateRequest(req, next, schema)
}

const ListItemSet = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    gachaId,
    itemSetId,
    filterBy,
    page,
    limit,
    sort,
    sortAsc
  } = req.body

  const {
    user
  }: any = req
  const userId = user._id ? user._id : null

  listItemSetService({
    gachaId,
    userId,
    itemSetId,
    filterBy,
    page,
    limit,
    sort,
    sortAsc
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
  CreateGachaSchema,
  CreateGacha,
  AddGachaItemSet,
  AddGachaItemSetSchema,
  RemoveGachaItemSet,
  RemoveGachaItemSetSchema,
  ListGacha,
  ListGachaSchema,
  CreateGachaPurchase,
  CreateGachaPurchaseSchema,
  ClaimGachaItemSetSchema,
  ClaimGachaItemSet,
  GachaDetail,
  ListBoughtGacha,
  ListBoughtGachaSchema,
  UpdateGacha,
  UpdateGachaSchema,
  ListOwnerGachaSchema,
  ListOwnerGacha,
  ActiveGachaSchema,
  ActiveGacha,
  EditTitleItemSetSchema,
  EditTitleItemSet,
  GachaOwnerDetail,
  GachaPurchaseDetail,
  RandomGacha,
  DeleteGachaSchema,
  DeleteGacha,
  ListItemSetByGachaId,
  ListItemSetSchema,
  ListItemSet
}