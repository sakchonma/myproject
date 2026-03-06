import {
  NextFunction,
  Request,
  Response
} from "express"
import Joi from "joi"
import {
  GLOBAL_MESSAGES
} from "../consts/globalMessages"
import {
  loggerErrorApi
} from '../middlewares/log'
import validateRequest from "../middlewares/validateRequest"
import {
  commentCreateServices,
  commentLikeServices,
  commentDisLikeServices,
  commentReportServices,
  commentListServices
} from '../services/comment'

const CommentCreateSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    // address: Joi.string()
    //   .required(),
    projectId: Joi.string()
      .required(),
    votingcontestsId: Joi.string()
      .required(),
    comment: Joi.string()
      .trim()
      .min(25)
      .max(200)
      .required(),
  })
  validateRequest(req, next, schema)
}

const CommentLikeSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    commentId: Joi.string().required(),
    projectId: Joi.string()
      .required(),
    votingcontestsId: Joi.string()
      .required(),
    // address: Joi.string()
    //   .required(),
  })
  validateRequest(req, next, schema)
}

const CommentDisLikeSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    commentId: Joi.string().required(),
    projectId: Joi.string()
      .required(),
    votingcontestsId: Joi.string()
      .required()
  })
  validateRequest(req, next, schema)
}

const CommentReportSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    commentId: Joi.string().required(),
    projectId: Joi.string()
      .required(),
    votingcontestsId: Joi.string()
      .required(),
    // address: Joi.string()
    //   .required(),
  })
  validateRequest(req, next, schema)
}

const CommentListSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    projectId: Joi.string().empty(""),
    nameToken: Joi.string().empty(""),
    name: Joi.string().empty(""),
    votingcontestsId: Joi.string().required(),
    page: Joi.number().required(),
    sort: Joi.string().required(),
    limit: Joi.number().required(),
  })
  validateRequest(req, next, schema)
}

const CommentCreate = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    projectId,
    comment,
    votingcontestsId
  } = req.body
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  commentCreateServices({
    projectId,
    address,
    comment,
    votingcontestsId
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

const CommentLike = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  const {
    commentId,
    projectId,
    votingcontestsId
  } = req.body
  commentLikeServices({
    commentId,
    projectId,
    votingcontestsId,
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

const CommentDisLike = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  const {
    commentId,
    projectId,
    votingcontestsId
  } = req.body
  commentDisLikeServices({
    commentId,
    projectId,
    votingcontestsId,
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

const CommentReport = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  const {
    commentId,
    projectId,
    votingcontestsId
  } = req.body
  commentReportServices({
    commentId,
    projectId,
    address,
    votingcontestsId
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

const CommentList = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const userId = user._id ? user._id : null
  const {
    projectId,
    name,
    nameToken,
    votingcontestsId,
    sort
  } = req.body
  commentListServices({
    projectId,
    name,
    nameToken,
    votingcontestsId,
    sort,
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
  CommentCreateSchema,
  CommentCreate,
  CommentLikeSchema,
  CommentLike,
  CommentDisLikeSchema,
  CommentDisLike,
  CommentReportSchema,
  CommentReport,
  CommentListSchema,
  CommentList
}