import {
  NextFunction,
  Request,
  Response
} from "express"
import Joi from "joi"
import {
  GLOBAL_MESSAGES
} from "../../consts/globalMessages"
import {
  loggerErrorApi
} from '../../middlewares/log'
import validateRequest from "../../middlewares/validateRequest"
import {
  commentListServices,
  commentBanServices,
  commentListReportServices
} from '../../services/admin/comment'

const CommentListSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    projectId: Joi.string().required(),
    votingcontestsId: Joi.string().required(),
    page: Joi.number().required(),
    sort: Joi.string().required(),
    limit: Joi.number().required(),
  })
  validateRequest(req, next, schema)
}
const CommentListReportSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    page: Joi.number().empty(""),
    sort: Joi.string().empty(""),
    limit: Joi.number().empty(""),
    active: Joi.boolean().empty("").allow(null),
    sortBy: Joi.number().empty(""),
  })
  validateRequest(req, next, schema)
}

const AdminBanSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    commentId: Joi.string().required(),
    projectId: Joi.string().required(),
    ban: Joi.boolean()
      .strict()
      .required(),
  })
  validateRequest(req, next, schema)
}

const CommentList = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  commentListServices({ ...req.body })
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

const AdminCommentBan = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  commentBanServices({ ...req.body })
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

const CommentListReport = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    page,
    sort,
    limit,
    active,
    sortBy
  } = req.body
  commentListReportServices({
    page,
    sort,
    limit,
    active,
    sortBy
  })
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
  CommentListSchema,
  CommentList,
  AdminBanSchema,
  AdminCommentBan,
  CommentListReportSchema,
  CommentListReport
}