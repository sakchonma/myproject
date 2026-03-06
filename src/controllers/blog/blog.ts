import {
  NextFunction,
  Request,
  Response
} from "express"
import Joi from "joi"
import validateRequest from "../../middlewares/validateRequest"
import {
  detailBlog as detailBlogService,
  listBlog as listBlogService,
  likeBlog as likeBlogService,
  shareBlog as shareBlogService,
  dislikeBlog as dislikeBlogService,
  reportBlog as reportBlogService,
  listBlogTrending as listBlogTrendingService,
  listHighlightBlog as listhighlightService,
  listRelatedBlog as listRelatedBlogService,
  updateBlogContract as updateBlogContractService,
  updateIsPublishBlog as updateIsPublishBlogService,
  listLikedBlog as listLikedBlogService,
  listPurchaseBlog as listPurchaseBlogService,
  refreshBlogPrice as refreshBlogPriceService
} from "../../services/blog/blog"
import {
  GLOBAL_MESSAGES
} from "../../consts/globalMessages"
import {
  loggerErrorApi
} from '../../middlewares/log'

const DetailBlogSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    blogId: Joi.string().required(),
  })

  validateRequest(req, next, schema)
}

const DetailBlog = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  const ipAddress = req.ip
  const {
    blogId
  } = req.body
  detailBlogService({
    address,
    ipAddress,
    blogId,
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

const ListBlogSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    title: Joi.string().empty(""),
    type: Joi.string().empty(""),
    sort: Joi.string().empty(""),
    page: Joi.number().required(),
    limit: Joi.number().required(),
    tagId: Joi.string().empty(""),
  })

  validateRequest(req, next, schema)
}

const ListBlog = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    title,
    type,
    sort,
    page,
    limit,
    tagId
  } = req.body
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  listBlogService({
    address,
    title,
    type,
    sort,
    page,
    limit,
    tagId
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

const LikeBlogSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    blogId: Joi.string().required(),
  })

  validateRequest(req, next, schema)
}

const LikeBlog = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  const {
    blogId
  } = req.body
  likeBlogService({
    address,
    blogId,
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

const DislikeBlogSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    blogId: Joi.string().required(),
  })

  validateRequest(req, next, schema)
}

const DislikeBlog = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  const {
    blogId
  } = req.body
  dislikeBlogService({
    address,
    blogId,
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

const ShareBlogSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    blogId: Joi.string().required(),
    social: Joi.string().required()
  })

  validateRequest(req, next, schema)
}

const ShareBlog = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  const ipAddress = req.ip
  const {
    blogId,
    social
  } = req.body
  shareBlogService({
    address,
    blogId,
    social,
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

const ReportBlogSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    blogId: Joi.string().required(),
    reportMessage: Joi.string().empty(""),
  })

  validateRequest(req, next, schema)
}

const ReportBlog = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  const {
    blogId,
    reportMessage
  } = req.body
  reportBlogService({
    address,
    blogId,
    reportMessage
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

const ListTrendingBlogSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    previousDay: Joi.number().empty(""),
    page: Joi.number().required(),
    limit: Joi.number().required(),
  })

  validateRequest(req, next, schema)
}

const ListTrendingBlog = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    previousDay,
    page,
    limit,
  } = req.body
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  listBlogTrendingService({
    previousDay,
    page,
    limit,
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

const ListHighlightBlogSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    sort: Joi.string().empty(""),
    page: Joi.number().required(),
    limit: Joi.number().required(),
  })

  validateRequest(req, next, schema)
}

const ListHighlightBlog = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  const {
    sort,
    page,
    limit,
  } = req.body
  listhighlightService({
    address,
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

const ListRelatedBlogSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    blogId: Joi.string().required(),
    limit: Joi.number().required(),
  })

  validateRequest(req, next, schema)
}

const ListRelatedBlog = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    blogId,
    limit,
  } = req.body
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  listRelatedBlogService({
    address,
    blogId,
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

const UpdateBlogContractSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    blogId: Joi.string().required(),
    blogContractId: Joi.string().required(),
  })

  validateRequest(req, next, schema)
}

const UpdateBlogContract = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  const {
    blogId,
    blogContractId,
  } = req.body
  updateBlogContractService({
    blogId,
    address,
    blogContractId,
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

const UpdateIsPublishBlogSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    blogId: Joi.string().required()
  })

  validateRequest(req, next, schema)
}

const UpdateIsPublishBlog = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  const {
    blogId,
  } = req.body
  updateIsPublishBlogService({
    blogId,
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

const ListLikedBlogSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    title: Joi.string().empty(""),
    sort: Joi.string().empty(""),
    page: Joi.number().required(),
    limit: Joi.number().required(),
    tagId: Joi.string().empty(""),
    sortAsc: Joi.boolean().empty("")
  })

  validateRequest(req, next, schema)
}

const ListLikedBlog = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    title,
    sort,
    page,
    limit,
    tagId,
    sortAsc
  } = req.body
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  listLikedBlogService({
    address,
    title,
    sort,
    page,
    limit,
    tagId,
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

const ListPurchaseBlogSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    title: Joi.string().empty(""),
    sort: Joi.string().empty(""),
    page: Joi.number().required(),
    limit: Joi.number().required(),
    tagId: Joi.string().empty(""),
  })

  validateRequest(req, next, schema)
}

const ListPurchaseBlog = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    title,
    sort,
    page,
    limit,
    tagId
  } = req.body
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  listPurchaseBlogService({
    address,
    title,
    sort,
    page,
    limit,
    tagId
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

const RefreshBlogPrice = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    blogId,
  } = req.params
  refreshBlogPriceService({
    blogId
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
  DetailBlogSchema,
  DetailBlog,
  ListBlogSchema,
  ListBlog,
  LikeBlogSchema,
  LikeBlog,
  ShareBlogSchema,
  ShareBlog,
  DislikeBlogSchema,
  DislikeBlog,
  ReportBlogSchema,
  ReportBlog,
  ListTrendingBlogSchema,
  ListTrendingBlog,
  ListHighlightBlogSchema,
  ListHighlightBlog,
  ListRelatedBlog,
  ListRelatedBlogSchema,
  UpdateBlogContractSchema,
  UpdateBlogContract,
  UpdateIsPublishBlogSchema,
  UpdateIsPublishBlog,
  ListLikedBlogSchema,
  ListLikedBlog,
  ListPurchaseBlogSchema,
  ListPurchaseBlog,
  RefreshBlogPrice
}