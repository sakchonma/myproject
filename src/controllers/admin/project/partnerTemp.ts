import {
  NextFunction,
  Request,
  Response
} from "express"
import Joi from "joi"
import validateRequest from "../../../middlewares/validateRequest"
import {
  listPartner as listPartnerService,
  approvePartner as approvePartnerService,
  partnerSwap as partnerSwapServices
} from "../../../services/admin/project/partnerTemp"
import {
  GLOBAL_MESSAGES
} from "../../../consts/globalMessages"
import {
  loggerErrorApi
} from '../../../middlewares/log'

const ListPartnerSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    projectTempId: Joi.string().required(),
    page: Joi.number().required(),
    sort: Joi.string().empty(""),
    limit: Joi.number().empty("")
  })

  validateRequest(req, next, schema)
}

const ListPartner = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    projectTempId,
    page,
    sort,
    limit
  } = req.body
  listPartnerService({
    projectTempId,
    page,
    sort,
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

const ApprovePartnerSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    statusApprove: Joi.array().required(),
    arrayPartnerId: Joi.array().required(),
    text: Joi.string(),
  })

  validateRequest(req, next, schema)
}

const ApprovePartner = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    statusApprove,
    arrayPartnerId,
    text
  } = req.body
  approvePartnerService({
    statusApprove,
    arrayPartnerId,
    text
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

const PartnerSwapSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    listPartner: Joi.array()
      .items({
        partnerId: Joi.string().required(),
        index: Joi.number()
          .integer()
          .min(0)
          .required(),
      })
      .strict()
  })
  validateRequest(req, next, schema)
}

const PartnerSwap = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    listPartner,
  } = req.body
  partnerSwapServices({ listPartner })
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
  ListPartnerSchema,
  ListPartner,
  ApprovePartnerSchema,
  ApprovePartner,
  PartnerSwapSchema,
  PartnerSwap
}