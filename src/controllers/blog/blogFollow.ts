import {
  NextFunction,
  Request,
  Response
} from "express"
import Joi from "joi"
import validateRequest from "../../middlewares/validateRequest"
import {
  blogFollow as blogFollowService,
  blogFollowList as blogFollowListService
} from "../../services/blog/blogFollow"
import {
  GLOBAL_MESSAGES
} from "../../consts/globalMessages"
import {
  loggerErrorApi
} from '../../middlewares/log'


const BlogFollowSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    profileId: Joi.string().required()
  })

  validateRequest(req, next, schema)
}

const BlogFollow = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  const {
    profileId
  } = req.body
  blogFollowService({
    profileId,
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

const BlogFollowListSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    page: Joi.number().required(),
    limit: Joi.number().required()
  })

  validateRequest(req, next, schema)
}


const BlogFollowList = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const {
    page,
    limit
  } = req.body
  const address = user.address ? user.address : ""
  blogFollowListService({
    address,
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
  BlogFollowSchema,
  BlogFollow,
  BlogFollowListSchema,
  BlogFollowList
}