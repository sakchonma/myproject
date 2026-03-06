import {
  NextFunction,
  Request,
  Response
} from "express"
import { MIN_PROBABILITY } from "../../consts/lootBox"
import Joi from "joi"
import validateRequest from "../../middlewares/validateRequest"
import validateRequestParam from "../../middlewares/validateRequestParam"
import {
  createLootBox as createLootBoxService,
  generateKeyOpen as generateKeyOpenService,
  listLootboxKeyUser as listLootboxKeyUserService,
  listLootboxProject as listLootboxProjectService,
  detailLootboxProject as detailLootboxProjectService,
  listLootboxProjectKey as listLootboxProjectKeyService,
  listLootboxUserItem as listLootboxUserItemService,
  listLootboxProjectItemUser as listLootboxProjectItemUserService,
  detailLootboxProjectKey as detailLootboxProjectKeyService,
  detailLootboxProjectItemUser as detailLootboxProjectItemUserService,
  categoryLootbox as categoryLootboxService,
  listTransactionEvent as listTransactionEventService,
  detailBalance as detailBalanceService,
  updateLootBoxProfile as updateLootBoxProfileService,
  detailProfileUser as detailProfileUserService,
  statusLootboxProject as statusLootboxProjectService,
  itemRandom as itemRandomService,
  listLootBoxItem as listLootBoxItemService,
  listLootBoxUser as listLootBoxUserService,
  listLootboxRandomHistory as listLootboxRandomHistoryService,
  detailRandomLootBox as detailRandomLootBoxService,
} from "../../services/openapi/lootBox"
import {
  GLOBAL_MESSAGES
} from "../../consts/globalMessages"
import {
  loggerErrorApi
} from '../../middlewares/log'

const CreateLootBoxSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    name: Joi.string().trim().max(250).required(),
    image: Joi.string().pattern(new RegExp("^.*\.(jpeg|png|jpg)$")).required().messages({
      "string.pattern.base": "Image must be a jpeg or png format.",
    }),
    description: Joi.string().trim().max(2000),
    category: Joi.string().trim(),
    item: Joi.array().items({
      name: Joi.string().trim().max(100).required(),
      probability: Joi.number().min(MIN_PROBABILITY).max(100).raw().required(),
      type: Joi.string().trim(),
      description: Joi.string().trim().max(2000),
      image: Joi.string().pattern(new RegExp("^.*\.(jpeg|png|jpg|webp)$")).empty('').messages({
        "string.pattern.base": "Image must be a jpeg or png or webp format.",
      }),
      itemId: Joi.string().optional().allow(null),
      itemAddress: Joi.string().optional().allow(null),
      metadata: Joi.object().optional().allow(null),
      color: Joi.string().optional().allow(null),
    }).min(1).required(),
  })

  validateRequest(req, next, schema)
}

const CreateLootBox = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const {
    name,
    image,
    description,
    item,
    category,
  } = req.body
  const userId = user._id
  const address = user.address
  createLootBoxService({
    userId,
    address,
    name,
    image,
    description,
    item,
    category,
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

const GenerateKeyOpenSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    boxId: Joi.string().required(),
    keyFor: Joi.array().items({
      address: Joi.string().required(),
      amount: Joi.number().min(1).required()
    }).required()
  })

  validateRequest(req, next, schema)
}

const GenerateKeyOpen = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const {
    boxId,
    keyFor
  } = req.body
  const userId = user._id
  const address = user.address
  generateKeyOpenService({
    address,
    userId,
    boxId,
    keyFor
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

const ListLootboxKeyUserSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    nameLootBox: Joi.string().trim().empty(""),
    address: Joi.string().trim().required(),
    page: Joi.number().required(),
    limit: Joi.number().required(),
  })

  validateRequest(req, next, schema)
}

const ListLootboxKeyUser = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const userId = user._id ? user._id : ""
  const {
    nameLootBox,
    address,
    page,
    limit,
  } = req.body
  listLootboxKeyUserService({
    nameLootBox,
    address,
    page,
    limit,
    userId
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

const ListLootboxProjectSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    nameLootBox: Joi.string().empty(""),
    scStatus: Joi.string().empty(""),
    page: Joi.number().required(),
    limit: Joi.number().required(),
  })

  validateRequest(req, next, schema)
}

const ListLootboxProject = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    nameLootBox,
    scStatus,
    page,
    limit,
  } = req.body
  const {
    user
  }: any = req
  const userId = user._id
  listLootboxProjectService({
    userId,
    nameLootBox,
    scStatus,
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

const DetailLootboxProjectSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    boxId: Joi.number().required(),
  })

  validateRequestParam(req, next, schema)
}

const DetailLootboxProject = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const boxId = req.params.boxId
  const {
    user
  }: any = req
  const userId = user._id ? user._id : ""
  detailLootboxProjectService({
    userId,
    boxId,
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

const ListLootboxProjectKeySchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    addressUser: Joi.string().empty("").allow(null),
    boxId: Joi.string().required(),
    page: Joi.number().required(),
    limit: Joi.number().required(),
  })

  validateRequest(req, next, schema)
}

const ListLootboxProjectKey = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    addressUser,
    boxId,
    page,
    limit,
  } = req.body
  const {
    user
  }: any = req
  const userId = user._id
  listLootboxProjectKeyService({
    userId,
    addressUser,
    boxId,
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

const ListLootboxUserItemSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    nameLootBox: Joi.string().empty(""),
    address: Joi.string().trim().required(),
    page: Joi.number().min(0).required(),
    limit: Joi.number().min(0).required(),
  })

  validateRequest(req, next, schema)
}

const ListLootboxUserItem = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    nameLootBox,
    page,
    limit,
    address
  } = req.body
  const {
    user
  }: any = req
  const userId = user._id
  listLootboxUserItemService({
    userId,
    nameLootBox,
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

const ListLootboxProjectItemUserSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    address: Joi.string().trim().required()
  })

  validateRequest(req, next, schema)
}

const ListLootboxProjectItemUser = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    address
  } = req.body
  const {
    user
  }: any = req
  const userId = user._id
  listLootboxProjectItemUserService({
    userId,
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

const DetailLootboxProjectKey = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const lootBoxId = req.params.lootBoxId
  const address = req.params.address
  const {
    user
  }: any = req
  const userId = user._id ? user._id : ""
  detailLootboxProjectKeyService({
    userId,
    lootBoxId,
    address,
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

const DetailLootboxProjectItemUser = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const lootBoxId = req.params.lootBoxId
  const {
    user
  }: any = req
  const userId = user._id ? user._id : ""
  const address = user.address ? user.address : ""
  detailLootboxProjectItemUserService({
    userId,
    address,
    lootBoxId,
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

const CategoryLootbox = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const userId = user._id ? user._id : ""
  categoryLootboxService({
    userId,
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

const ListTransactionEventSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    address: Joi.string().required(),
    event: Joi.string().empty(""),
    page: Joi.number().required(),
    limit: Joi.number().required(),
  })

  validateRequest(req, next, schema)
}

const ListTransactionEvent = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    address,
    event,
    page,
    limit,
  } = req.body
  listTransactionEventService({
    address,
    event,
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

const DetailBalance = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const address = req.params.address
  const type = req.params.type
  detailBalanceService({
    address,
    type,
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

const UpdateLootBoxProfileSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    lootboxBanner: Joi.string().optional().allow(null).empty(""),
    lootboxDescription: Joi.string().optional().allow(null).empty(""),
  })

  validateRequest(req, next, schema)
}

const UpdateLootBoxProfile = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const userId = user._id ? user._id : ""
  const {
    lootboxBanner,
    lootboxDescription,
  } = req.body
  updateLootBoxProfileService({
    userId,
    lootboxBanner,
    lootboxDescription,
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

const DetailProfileUser = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const address = user.address
  detailProfileUserService({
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

const StatusLootboxProjectSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    lootBoxId: Joi.string().trim().required(),
  })

  validateRequestParam(req, next, schema)
}

const StatusLootboxProject = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const lootBoxId = req.params.lootBoxId
  const {
    user
  }: any = req
  const userId = user._id
  statusLootboxProjectService({
    userId,
    lootBoxId,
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

const ItemRandom = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const requestId = req.params.requestId
  const {
    user
  }: any = req
  const userId = user._id ? user._id : null
  const address = user.address ? user.address : ""
  itemRandomService({
    userId,
    requestId,
    address,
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

const ListLootBoxItemSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    lootboxId: Joi.string().required(),
    page: Joi.number().min(0).required(),
    limit: Joi.number().min(0).required(),
    sort: Joi.string().empty("").allow(null),
    sortBy: Joi.number().empty("").allow(null),
  })

  validateRequest(req, next, schema)
}

const ListLootBoxItem = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    lootboxId,
    page,
    limit,
    sort,
    sortBy
  } = req.body
  const {
    user
  }: any = req
  const userId = user._id
  listLootBoxItemService({
    userId,
    lootboxId,
    page,
    limit,
    sort,
    sortBy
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

const ListLootBoxUserSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    category: Joi.string().empty("").allow(null),
    nameLootBox: Joi.string().empty("").allow(null),
    sort: Joi.string().empty("").allow(null),
    page: Joi.number().required(),
    limit: Joi.number().required(),
  })

  validateRequest(req, next, schema)
}

const ListLootBoxUser = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    category,
    nameLootBox,
    sort,
    page,
    limit,
  } = req.body
  const {
    user
  }: any = req
  const userId = user._id ? user._id : null
  const address = user.address ? user.address : ""
  listLootBoxUserService({
    userId,
    address,
    category,
    nameLootBox,
    sort,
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

const ListLootboxRandomHistorySchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    startAt: Joi.number().empty("").allow(null),
    endAt: Joi.number().empty("").allow(null),
    page: Joi.number().min(1).optional(),
    limit: Joi.number().min(1).max(100).optional(),
    sortBy: Joi.number().empty("").allow(null),
  })

  validateRequest(req, next, schema)
}

const ListLootboxRandomHistory = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    startAt,
    endAt,
    page,
    limit,
    sortBy
  } = req.body
  const {
    user
  }: any = req
  const userId = user._id
  listLootboxRandomHistoryService({
    userId,
    startAt,
    endAt,
    page,
    limit,
    sortBy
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

const DetailRandomLootBox = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const requestId = req.params.requestId
  const {
    user
  }: any = req
  const userId = user._id
  detailRandomLootBoxService({
    requestId,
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
  CreateLootBox,
  CreateLootBoxSchema,
  GenerateKeyOpenSchema,
  GenerateKeyOpen,
  ListLootboxKeyUser,
  ListLootboxProjectSchema,
  ListLootboxProject,
  DetailLootboxProjectSchema,
  DetailLootboxProject,
  ListLootboxProjectKeySchema,
  ListLootboxProjectKey,
  ListLootboxUserItemSchema,
  ListLootboxUserItem,
  ListLootboxProjectItemUserSchema,
  ListLootboxProjectItemUser,
  DetailLootboxProjectKey,
  DetailLootboxProjectItemUser,
  ListLootboxKeyUserSchema,
  CategoryLootbox,
  ListTransactionEventSchema,
  ListTransactionEvent,
  DetailBalance,
  UpdateLootBoxProfileSchema,
  UpdateLootBoxProfile,
  DetailProfileUser,
  StatusLootboxProjectSchema,
  StatusLootboxProject,
  ItemRandom,
  ListLootBoxItemSchema,
  ListLootBoxItem,
  ListLootBoxUserSchema,
  ListLootBoxUser,
  ListLootboxRandomHistorySchema,
  ListLootboxRandomHistory,
  DetailRandomLootBox
}