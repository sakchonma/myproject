import {
  NextFunction,
  Request,
  Response
} from "express"
import Joi from "joi"
import validateRequest from "../../middlewares/validateRequest"
import {
  detailMarketPlaceProfile as detailMarketPlaceProfileService,
  updateMarketPlaceProfile as updateMarketPlaceProfileService,
} from "../../services/marketplace/profile"
import {
  GLOBAL_MESSAGES
} from "../../consts/globalMessages"
import {
  loggerErrorApi
} from '../../middlewares/log'
const DetailMarketPlaceProfile = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const userId = user._id ? user._id : null
  detailMarketPlaceProfileService({
    userId,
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

const UpdateMarketPlaceProfileSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    marketplaceBanner: Joi.string().optional().allow(null).empty(""),
    marketplaceDescription: Joi.string().optional().allow(null).empty(""),
  })

  validateRequest(req, next, schema)
}

const UpdateMarketPlaceProfile = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const userId = user._id ? user._id : ""
  const {
    marketplaceBanner,
    marketplaceDescription,
  } = req.body
  updateMarketPlaceProfileService({
    userId,
    marketplaceBanner,
    marketplaceDescription,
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
  DetailMarketPlaceProfile,
  UpdateMarketPlaceProfileSchema,
  UpdateMarketPlaceProfile
}