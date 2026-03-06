import {
  NextFunction,
  Request,
  Response
} from "express"
import Joi from "joi"
import validateRequest from "../../middlewares/validateRequest"
import {
  updatePartner as updatePartnerService,
  createPartner as createPartnerService,
  listPartner as listPartnerService,
  deletePartner as deletePartnerService,
} from "../../services/project/partnerTemp"
import {
  GLOBAL_MESSAGES
} from "../../consts/globalMessages"
import {
  loggerErrorApi
} from '../../middlewares/log'

const CreatePartnerSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    projectTempId: Joi.string().required(),
    name: Joi.string().required(),
    urlContract: Joi.string().required(),
    logo: Joi.string().required(),
    statusApprove: Joi.string(),
    index: Joi.number().required(),
  })

  validateRequest(req, next, schema)
}

const CreatePartner = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const userId = user._id
  const {
    projectTempId,
    name,
    urlContract,
    logo,
    statusApprove,
    index,
  } = req.body
  createPartnerService({
    userId,
    projectTempId,
    name,
    urlContract,
    logo,
    statusApprove,
    index,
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

const UpdatePartnerSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    partnerId: Joi.string().required(),
    name: Joi.string().required(),
    urlContract: Joi.string().required(),
    logo: Joi.string().required(),
    statusApprove: Joi.string(),
    index: Joi.number().required(),
  })

  validateRequest(req, next, schema)
}

const UpdatePartner = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const userId = user._id
  const {
    partnerId,
    name,
    urlContract,
    logo,
    statusApprove,
    index,
  } = req.body
  updatePartnerService({
    partnerId,
    userId,
    name,
    urlContract,
    logo,
    statusApprove,
    index,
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
    user
  }: any = req
  const userId = user._id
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
    limit,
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

const DeletePartnerSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    partnerId: Joi.string().required(),
    wantDelete: Joi.boolean(),
  })

  validateRequest(req, next, schema)
}

const DeletePartner = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const userId = user._id
  const {
    partnerId,
    wantDelete,
  } = req.body
  deletePartnerService({
    partnerId,
    userId,
    wantDelete,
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
  CreatePartnerSchema,
  CreatePartner,
  UpdatePartnerSchema,
  UpdatePartner,
  ListPartnerSchema,
  ListPartner,
  DeletePartnerSchema,
  DeletePartner
}