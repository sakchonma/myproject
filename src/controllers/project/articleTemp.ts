import {
  NextFunction,
  Request,
  Response
} from "express"
import Joi from "joi"
import validateRequest from "../../middlewares/validateRequest"
import {
  createArticle as createArticleService,
  updateArticle as updateArticleService,
  listArticle as listArticleService,
  deleteArticle as deleteArticleService,
} from "../../services/project/articleTemp"
import {
  GLOBAL_MESSAGES
} from "../../consts/globalMessages"
import {
  loggerErrorApi
} from '../../middlewares/log'

const CreateArticleSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    projectTempId: Joi.string().required(),
    title: Joi.string().required(),
    detail: Joi.string().required(),
    link: Joi.string().required(),
    startDate: Joi.number().empty(),
    statusApprove: Joi.string().required(),
    index: Joi.number().required(),
    imageUrl: Joi.string().required(),
  })

  validateRequest(req, next, schema)
}

const CreateArticle = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const userId = user._id
  const {
    projectTempId,
    title,
    detail,
    link,
    startDate,
    statusApprove,
    index,
    imageUrl,
  } = req.body
  createArticleService({
    projectTempId,
    title,
    detail,
    link,
    startDate,
    statusApprove,
    index,
    imageUrl,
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

const UpdateArticleSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    articleId: Joi.string().required(),
    title: Joi.string().required(),
    detail: Joi.string().required(),
    link: Joi.string().required(),
    startDate: Joi.number().empty(),
    statusApprove: Joi.string().required(),
    index: Joi.number().required(),
    imageUrl: Joi.string().required(),
  })

  validateRequest(req, next, schema)
}

const UpdateArticle = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const userId = user._id
  const {
    articleId,
    title,
    detail,
    link,
    startDate,
    statusApprove,
    index,
    imageUrl,
  } = req.body
  updateArticleService({
    articleId,
    title,
    detail,
    link,
    startDate,
    statusApprove,
    index,
    imageUrl,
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

const ListArticleSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    projectTempId: Joi.string().required(),
    page: Joi.number().required(),
    sort: Joi.string().empty(""),
    limit: Joi.number().empty("")
  })

  validateRequest(req, next, schema)
}

const ListArticle = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const userId = user._id
  const {
    projectTempId,
    page,
    sort,
    limit
  } = req.body
  listArticleService({
    projectTempId,
    page,
    sort,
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

const DeleteArticleSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    articleId: Joi.string().required(),
    wantDelete: Joi.boolean(),
  })

  validateRequest(req, next, schema)
}

const DeleteArticle = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const userId = user._id
  const {
    articleId,
    wantDelete,
  } = req.body
  deleteArticleService({
    articleId,
    wantDelete,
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

export {
  CreateArticleSchema,
  CreateArticle,
  UpdateArticleSchema,
  UpdateArticle,
  ListArticleSchema,
  ListArticle,
  DeleteArticleSchema,
  DeleteArticle
}