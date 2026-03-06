import {
  NextFunction,
  Request,
  Response
} from "express"
import Joi from "joi"
import validateRequest from "../../../middlewares/validateRequest"
import {
  banBlogComment as banBlogCommentService,
  listReportBlogComment as listReportBlogCommentService,
} from "../../../services/admin/blog/blogComment"
import {
  GLOBAL_MESSAGES
} from "../../../consts/globalMessages"
import {
  loggerErrorApi
} from '../../../middlewares/log'

const BanBlogCommentSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    blogCommentId: Joi.string().required(),
    active: Joi.boolean().required(),
  })

  validateRequest(req, next, schema)
}

const BanBlogComment = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    blogCommentId,
    active
  } = req.body
  banBlogCommentService({
    blogCommentId,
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

const ListReportBlogCommentSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    blogId: Joi.string().empty(""),
    active: Joi.boolean().empty(""),
    page: Joi.number().required(),
    limit: Joi.number().required(),
    sort: Joi.string().empty(""),
    sortBy: Joi.number().empty("")
  })

  validateRequest(req, next, schema)
}

const ListReportBlogComment = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    blogId,
    active,
    page,
    limit,
    sort,
    sortBy
  } = req.body
  listReportBlogCommentService({
    blogId,
    active,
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

export {
  BanBlogCommentSchema,
  BanBlogComment,
  ListReportBlogCommentSchema,
  ListReportBlogComment
}