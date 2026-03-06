import {
  NextFunction,
  Request,
  Response
} from "express"
import Joi from "joi"
import validateRequest from "../../../middlewares/validateRequest"
import {
  listAgreementInprogress as listAgreementInprogressService,
  detailAgreementInprogress as detailAgreementInprogressService
} from "../../../services/lending/borrower/agreement"
import {
  GLOBAL_MESSAGES
} from "../../../consts/globalMessages"
import {
  loggerErrorApi
} from '../../../middlewares/log'

const ListAgreemnetInprogressSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    search: Joi.string().empty(""),
    sort: Joi.string().empty(""),
    page: Joi.number().required(),
    limit: Joi.number().required()
  })

  validateRequest(req, next, schema)
}

const ListAgreemnetInprogress = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const userId = user._id
  const {
    search,
    sort,
    page,
    limit
  } = req.body
  listAgreementInprogressService({
    userId,
    search,
    sort,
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

const DetailAgreemnetInprogress = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const userId = user._id
  const {
    agreement,
  } = req.params
  detailAgreementInprogressService({
    userId,
    agreement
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
  ListAgreemnetInprogressSchema,
  ListAgreemnetInprogress,
  DetailAgreemnetInprogress
}