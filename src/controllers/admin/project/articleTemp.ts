import {
  NextFunction,
  Request,
  Response
} from "express"
import Joi from "joi"
import validateRequest from "../../../middlewares/validateRequest"
import {
  GLOBAL_MESSAGES
} from "../../../consts/globalMessages"
import {
  loggerErrorApi
} from '../../../middlewares/log'
import {
  listArticle as listArticleService,
  approveArticle as approveArticleService,
  updateArticle as updateArticleService,
  articleSwap as articleSwapServices
} from "../../../services/admin/project/articleTemp"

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
    projectTempId,
    page,
    sort,
    limit
  } = req.body
  listArticleService({
    projectTempId,
    page,
    sort,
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

const ApproveArticleSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    statusApprove: Joi.array().required(),
    arrayArticleId: Joi.array().required(),
    text: Joi.string(),
  })

  validateRequest(req, next, schema)
}

const ApproveArticle = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    statusApprove,
    arrayArticleId,
    text
  } = req.body
  approveArticleService({
    statusApprove,
    arrayArticleId,
    text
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
    address: Joi.string().required(),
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
    articleId,
    address,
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
    address,
    title,
    detail,
    link,
    startDate,
    statusApprove,
    index,
    imageUrl,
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

const ArticleSwapSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    listArticle: Joi.array()
      .items({
        articleId: Joi.string().required(),
        index: Joi.number()
          .integer()
          .min(0)
          .required(),
      })
      .strict()
  })
  validateRequest(req, next, schema)
}

const ArticleSwap = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    listArticle,
  } = req.body
  articleSwapServices({ listArticle })
    .then((result) => {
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
  ListArticleSchema,
  ListArticle,
  ApproveArticleSchema,
  ApproveArticle,
  UpdateArticleSchema,
  UpdateArticle,
  ArticleSwapSchema,
  ArticleSwap
}
