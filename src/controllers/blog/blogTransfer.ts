import {
  NextFunction,
  Request,
  Response
} from "express"
import Joi from "joi"
import validateRequest from "../../middlewares/validateRequest"
import {
  createBlogTransfer as createBlogTransferService,
  updateBlogTransfer as updateBlogTransferService,
} from "../../services/blog/blogTransfer"
import {
  GLOBAL_MESSAGES
} from "../../consts/globalMessages"
import {
  loggerErrorApi
} from '../../middlewares/log'

const CreateBlogTransferSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    amountUPO: Joi.number().required(),
    blogId: Joi.string().required(),
  })

  validateRequest(req, next, schema)
}

const CreateBlogTransfer = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  const {
    amountUPO,
    blogId,
  } = req.body
  createBlogTransferService({
    address,
    amountUPO,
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

const UpdateBlogTransferSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    blogId: Joi.string().required(),
    status: Joi.string().required(),
    txHash: Joi.string().required(),
  })

  validateRequest(req, next, schema)
}

const UpdateBlogTransfer = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  const {
    status,
    blogId,
    txHash
  } = req.body
  updateBlogTransferService({
    address,
    status,
    blogId,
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

export {
  CreateBlogTransferSchema,
  CreateBlogTransfer,
  UpdateBlogTransferSchema,
  UpdateBlogTransfer
}