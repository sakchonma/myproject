import {
  NextFunction,
  Request,
  Response
} from "express"
import Joi from "joi"
import validateRequest from "../../middlewares/validateRequest"
import {
  createKYC as createKYCService,
  claimProject as claimProjectService,
  verifyProject as verifyProjectService,
  sendMailVerify as sendMailVerifyService
} from "../../services/claim/project"
import {
  GLOBAL_MESSAGES
} from "../../consts/globalMessages"
import {
  loggerErrorApi
} from '../../middlewares/log'

const CreateKYCSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    name: Joi.string().max(100).required(),
    project: Joi.string().required(),
    linkIn: Joi.string().empty('').allow(null),
    webProject: Joi.string().required(),
    imageKyc: Joi.string().required(),
    verifyCode: Joi.string().required()
  })

  validateRequest(req, next, schema)
}

const CreateKYC = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const userId = user._id
  const email = user.email
  const {
    name,
    project,
    linkIn,
    webProject,
    imageKyc,
    verifyCode
  } = req.body
  createKYCService({
    userId,
    email,
    name,
    project,
    linkIn,
    webProject,
    imageKyc,
    verifyCode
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

const ClaimProjectSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    projectId: Joi.string().required(),
    claimId: Joi.string().required()
  })

  validateRequest(req, next, schema)
}

const ClaimProject = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const userId = user._id ? user._id : ""
  const {
    projectId,
    claimId
  } = req.body
  claimProjectService({
    userId,
    projectId,
    claimId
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

const VerifyProject = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const userId = user._id ? user._id : ""
  const {
    projectId
  } = req.params
  verifyProjectService({
    userId,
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

const SendMailVerifySchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    project: Joi.string().required()
  })

  validateRequest(req, next, schema)
}

const SendMailVerify = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    project
  } = req.body
  const {
    user
  }: any = req
  const email = user.email
  const address = user.address
  const name = user.name
  sendMailVerifyService({
    project,
    email,
    address,
    name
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
  CreateKYCSchema,
  CreateKYC,
  ClaimProject,
  ClaimProjectSchema,
  VerifyProject,
  SendMailVerify,
  SendMailVerifySchema
}