import {
  NextFunction,
  Request,
  Response
} from "express"
import Joi from "joi"
import validateRequest from "../middlewares/validateRequest"
import {
  GLOBAL_MESSAGES
} from "../consts/globalMessages"
import {
  loggerErrorApi
} from "../middlewares/log"
import {
  getPackage as getPackageService,
  packageMyOwner as packageMyOwnerService,
} from "../services/package"

const GetPackage = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  getPackageService()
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

const GetPackageOwnerSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    projectId: Joi.string().required(),
  })
  validateRequest(req, next, schema)
}

const GetPackageOwner = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    projectId
  } = req.body
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  packageMyOwnerService({
    address,
    projectId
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
  GetPackage,
  GetPackageOwnerSchema,
  GetPackageOwner
}