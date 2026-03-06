import {
  NextFunction,
  Request,
  Response
} from "express"
import Joi from "joi"
import { GLOBAL_MESSAGES } from "../../consts/globalMessages"
import { loggerErrorApi } from "../../middlewares/log"
import validateRequest from "../../middlewares/validateRequest"
import { 
  detailSeoMetaTag as detailSeoMetaTagService
} from "../../services/seo/seoMetaTag"

const DetailSeoMetaTagSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    url: Joi.string().required(),
  })

  validateRequest(req, next, schema)
}

const DetailSeoMetaTag = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    url
  } = req.body
  detailSeoMetaTagService({
    url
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
  DetailSeoMetaTagSchema,
  DetailSeoMetaTag
}