import {NextFunction, Request, Response} from "express"
import Joi from "joi"
import validateRequest from "../../middlewares/validateRequest"
import {
  GLOBAL_MESSAGES
} from "../../consts/globalMessages"
import {
  loggerErrorApi
} from "../../middlewares/log"
import {
   createDonate as createDonateService,
  getDonateDetail as getDonateDetailService
} from "../../services/blog/blogDonate"

// Validators blog donate Swap
const BlogDonateCreateSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    blogId: Joi.string().required(),
    amount: Joi.number().required(),
  })
  validateRequest(req, next, schema)
}

// Create blog donate
const BlogDonateCreate = async (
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
    amount
  } = req.body
  createDonateService({ address, blogId, amount })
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

const GetDetailDonate = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  const blogDonateId = req.params.blogDonateId
  getDonateDetailService({ address, blogDonateId })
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
  BlogDonateCreateSchema,
  BlogDonateCreate,
  GetDetailDonate
}