import {
  NextFunction,
  Request,
  Response
} from "express"
import Joi from "joi"
import validateRequest from "../../middlewares/validateRequest"
import {
  registerOpenApi as registerOpenApiService,
  sendMailVerifyCode as sendMailVerifyCodeService,
  detailRegisterKey as detailRegisterKeyService,
  regenerateKey as regenerateKeyService,
  sendMailVerifyCodeRegenerate as sendMailVerifyCodeRegenerateService,
  getFeatures as getFeaturesService,
  generateKey as generateKeyService,
  updateKey as updateKeyService,
} from "../../services/openapi/register"
import {
  GLOBAL_MESSAGES
} from "../../consts/globalMessages"
import {
  loggerErrorApi
} from '../../middlewares/log'

const RegisterOpenApiSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    idVerify: Joi.string().required(),
    verifyCode: Joi.string().required(),
  })

  validateRequest(req, next, schema)
}

const RegisterOpenApi = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const userId = user._id ? user._id : null
  const {
    idVerify,
    verifyCode,
  } = req.body
  registerOpenApiService({
    userId,
    idVerify,
    verifyCode,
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

const SendMailVerifyCodeOpenApi = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const userId = user._id ? user._id : null
  sendMailVerifyCodeService({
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

const DetailRegisterKeySchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    feature: Joi.string().required()
  })

  validateRequest(req, next, schema)
}

const DetailRegisterKey = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const userId = user._id ? user._id : null
  const {
    feature
  } = req.body
  detailRegisterKeyService({
    userId,
    feature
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

const RegenerateKeySchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    openApiId: Joi.string().required(),
  })

  validateRequest(req, next, schema)
}

const RegenerateKey = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user,
  }: any = req
  const userId = user._id
  const {
    openApiId,
  } = req.body
  regenerateKeyService({
    userId,
    openApiId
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

const SendMailVerifyCodeRegenerateOpenApi = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const userId = user._id ? user._id : null
  sendMailVerifyCodeRegenerateService({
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

const GetFeatures = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  getFeaturesService().then((result) => {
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

const GenerateKeySchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    featureId: Joi.string().required(),
    callBack: Joi.string().required(),
  })

  validateRequest(req, next, schema)
}

const GenerateKey = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const userId = user._id ? user._id : null
  const {
    featureId,
    callBack,
  } = req.body
  generateKeyService({
    userId,
    featureId,
    callBack,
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

const UpdateKeySchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    openApiId: Joi.string().required(),
    callBack: Joi.string().required(),
  })

  validateRequest(req, next, schema)
}

const UpdateKey = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const userId = user._id ? user._id : null
  const {
    openApiId,
    callBack,
  } = req.body
  updateKeyService({
    userId,
    openApiId,
    callBack,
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
  RegisterOpenApiSchema,
  RegisterOpenApi,
  SendMailVerifyCodeOpenApi,
  DetailRegisterKeySchema,
  DetailRegisterKey,
  RegenerateKeySchema,
  RegenerateKey,
  SendMailVerifyCodeRegenerateOpenApi,
  GetFeatures,
  GenerateKeySchema,
  GenerateKey,
  UpdateKeySchema,
  UpdateKey
}