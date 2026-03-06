import {
  NextFunction,
  Request,
  Response
} from "express"
import Joi from "joi"
import validateRequest from "../../middlewares/validateRequest"
import {
  createBlogTemp as createBlogTempService,
  updateBlogTemp as updateBlogTempService,
  detailBlogTemp as detailBlogTempService,
  listBlogTemp as listBlogTempService,
  deleteBlogTemp as deleteBlogTempService,
  listDonateBlogTemp as listDonateBlogTempService,
  listRewardBlogTemp as listRewardBlogTempService,
  claimBlogTempReward as claimBlogTempRewardService,
  claimFollowReward as claimFollowRewardService,
  getFollowReward as getFollowRewardService,
  listBlogTempForRepresentative as listBlogTempForRepresentativeService,
  listMyEditor as listMyEditorService,
  listMyEditorBlogTemp as listMyEditorBlogTempService,
  listMyOwner as listMyOwnerService,
  listMyOwnerBlogTemp as listMyOwnerBlogTempService
} from "../../services/blog/blogTemp"
import {
  GLOBAL_MESSAGES
} from "../../consts/globalMessages"
import {
  loggerErrorApi
} from '../../middlewares/log'

const CreateBlogTempSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    title: Joi.string().trim().required(),
    body: Joi.string().trim().required(),
    type: Joi.array().empty(""),
    active: Joi.boolean(),
    countChar: Joi.number(),
    statusApprove: Joi.string().required(),
    tag: Joi.array(),
    newTag: Joi.array(),
    image: Joi.string(),
    shortDescription: Joi.string().trim().required(),
    userAccount: Joi.string(),
    shortBody: Joi.string().trim().required(),
    isPaidType: Joi.boolean().required(),
    blogPrice: Joi.number().required()
  })

  validateRequest(req, next, schema)
}

const CreateBlogTemp = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  const {
    title,
    body,
    type,
    active,
    countChar,
    statusApprove,
    tag,
    newTag,
    image,
    shortDescription,
    userAccount,
    shortBody,
    isPaidType,
    blogPrice
  } = req.body
  createBlogTempService({
    address,
    title,
    body,
    type,
    active,
    countChar,
    statusApprove,
    tag,
    newTag,
    image,
    shortDescription,
    userAccount,
    shortBody,
    isPaidType,
    blogPrice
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

const UpdateBlogTempSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    blogTempId: Joi.string().required(),
    title: Joi.string().trim().required(),
    body: Joi.string(),
    type: Joi.array(),
    countChar: Joi.number(),
    statusApprove: Joi.string(),
    tag: Joi.array(),
    image: Joi.string(),
    shortDescription: Joi.string().trim().required(),
    shortBody: Joi.string().trim().required(),
    isPaidType: Joi.boolean().required(),
    blogPrice: Joi.number().required(),
    userAccount: Joi.string().empty(""),
  })

  validateRequest(req, next, schema)
}

const UpdateBlogTemp = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  const {
    blogTempId,
    title,
    body,
    type,
    countChar,
    statusApprove,
    tag,
    image,
    shortDescription,
    shortBody,
    isPaidType,
    blogPrice,
    userAccount
  } = req.body
  updateBlogTempService({
    blogTempId,
    address,
    title,
    body,
    type,
    countChar,
    statusApprove,
    tag,
    image,
    shortDescription,
    shortBody,
    isPaidType,
    blogPrice,
    userAccount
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

const DeleteBlogTempSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    blogTempId: Joi.string().required(),
  })

  validateRequest(req, next, schema)
}

const DeleteBlogTemp = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  const {
    blogTempId
  } = req.body
  deleteBlogTempService({
    address,
    blogTempId,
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

const DetailBlogTempSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    blogTempId: Joi.string().required(),
  })

  validateRequest(req, next, schema)
}

const DetailBlogTemp = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  const {
    blogTempId
  } = req.body
  detailBlogTempService({
    address,
    blogTempId,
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

const ListBlogTempSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    title: Joi.string().empty(""),
    statusApprove: Joi.string().empty(""),
    type: Joi.string().empty(""),
    sort: Joi.string().empty(""),
    page: Joi.number().required(),
    limit: Joi.number().required(),
  })

  validateRequest(req, next, schema)
}

const ListBlogTemp = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  const {
    title,
    statusApprove,
    type,
    sort,
    page,
    limit
  } = req.body
  listBlogTempService({
    address,
    title,
    statusApprove,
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

const ListDonateBlogTempSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    blogTempId: Joi.string().required(),
  })

  validateRequest(req, next, schema)
}

const ListDonateBlogTemp = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  const {
    blogTempId
  } = req.body
  listDonateBlogTempService({
    address,
    blogTempId,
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

const ListRewardBlogTempSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    blogTempId: Joi.string().required(),
  })

  validateRequest(req, next, schema)
}

const ListRewardBlogTemp = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  const {
    blogTempId
  } = req.body
  listRewardBlogTempService({
    address,
    blogTempId,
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


const ClaimBlogTempRewardSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    blogTempId: Joi.string().required()
  })

  validateRequest(req, next, schema)
}

const ClaimBlogTempReward = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  const {
    blogTempId
  } = req.body
  claimBlogTempRewardService({
    address,
    blogTempId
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

const ClaimFollowReward = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  claimFollowRewardService({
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
const GetFollowReward = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  getFollowRewardService({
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
const ListBlogTempForRepresentativeSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    title: Joi.string().empty(""),
    statusApprove: Joi.string().empty(""),
    type: Joi.string().empty(""),
    sort: Joi.string().empty(""),
    page: Joi.number().required(),
    limit: Joi.number().required(),
  })

  validateRequest(req, next, schema)
}

const ListBlogTempForRepresentative = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  const {
    title,
    statusApprove,
    type,
    sort,
    page,
    limit
  } = req.body
  listBlogTempForRepresentativeService({
    address,
    title,
    statusApprove,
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

const ListMyEditorSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    editorNameOrEmail: Joi.string().empty(""),
    sort: Joi.string().empty(""),
    page: Joi.number().required(),
    limit: Joi.number().required(),
  })

  validateRequest(req, next, schema)
}

const ListMyEditor = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  const {
    editorNameOrEmail,
    sort,
    page,
    limit
  } = req.body
  listMyEditorService({
    address,
    editorNameOrEmail,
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

const ListMyEditorBlogTempSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    representativeId: Joi.string().required(),
    sort: Joi.string().empty(""),
    page: Joi.number().required(),
    limit: Joi.number().required(),
  })

  validateRequest(req, next, schema)
}

const ListMyEditorBlogTemp = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  const {
    representativeId,
    sort,
    page,
    limit
  } = req.body
  listMyEditorBlogTempService({
    address,
    representativeId,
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

const ListMyOwnerSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    ownerNameOrEmail: Joi.string().empty(""),
    sort: Joi.string().empty(""),
    page: Joi.number().required(),
    limit: Joi.number().required(),
  })

  validateRequest(req, next, schema)
}

const ListMyOwner = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  const {
    ownerNameOrEmail,
    sort,
    page,
    limit
  } = req.body
  listMyOwnerService({
    address,
    ownerNameOrEmail,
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

const ListMyOwnerBlogTempSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    ownerId: Joi.string().required(),
    sort: Joi.string().empty(""),
    page: Joi.number().required(),
    limit: Joi.number().required(),
  })

  validateRequest(req, next, schema)
}

const ListMyOwnerBlogTemp = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  const {
    ownerId,
    sort,
    page,
    limit
  } = req.body
  listMyOwnerBlogTempService({
    address,
    ownerId,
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
  CreateBlogTempSchema,
  CreateBlogTemp,
  UpdateBlogTempSchema,
  UpdateBlogTemp,
  DeleteBlogTempSchema,
  DeleteBlogTemp,
  DetailBlogTempSchema,
  DetailBlogTemp,
  ListBlogTempSchema,
  ListBlogTemp,
  ListDonateBlogTempSchema,
  ListDonateBlogTemp,
  ClaimBlogTempRewardSchema,
  ClaimBlogTempReward,
  ListRewardBlogTempSchema,
  ListRewardBlogTemp,
  ClaimFollowReward,
  GetFollowReward,
  ListBlogTempForRepresentativeSchema,
  ListBlogTempForRepresentative,
  ListMyEditorSchema,
  ListMyEditor,
  ListMyEditorBlogTempSchema,
  ListMyEditorBlogTemp,
  ListMyOwnerSchema,
  ListMyOwner,
  ListMyOwnerBlogTempSchema,
  ListMyOwnerBlogTemp
}