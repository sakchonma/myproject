import {
  NextFunction,
  Request,
  Response
} from "express"
import {
  GLOBAL_MESSAGES
} from "../../consts/globalMessages"
import {
  loggerErrorApi
} from "../../middlewares/log"
import Joi from "joi"
import validateRequest from "../../middlewares/validateRequest"
import {
  createPackage as createPackageService,
  deletePackage as deletePackageService,
  getPackageList as getPackageListService,
  updatePackage as updatePackageService,
  updateStatusPackage as updateStatusPackageService
} from "../../services/admin/package"

const CreatePackageSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    type: Joi.string().required(),
    title: Joi.string().required(),
    description: Joi.array().required(),
    price: Joi.number().required(),
    isFree: Joi.boolean(),
    limitBanner: Joi.number().required(),
    limitMarketingPromote: Joi.number(),
    isDownload: Joi.boolean(),
    isViewChart: Joi.boolean(),
    isOpenApi: Joi.boolean(),
  })

  validateRequest(req, next, schema)
}

const CreatePackage = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    type,
    title,
    description,
    price,
    isFree,
    limitBanner,
    limitMarketingPromote,
    isDownload,
    isViewChart,
    isOpenApi
  } = req.body
  createPackageService({
    type,
    title,
    description,
    price,
    isFree,
    limitBanner,
    limitMarketingPromote,
    isDownload,
    isViewChart,
    isOpenApi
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

const UpdatePackageSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    packageId: Joi.string().required(),
    type: Joi.string().required(),
    title: Joi.string().required(),
    description: Joi.array().required(),
    price: Joi.number().required(),
    isFree: Joi.boolean(),
    limitBanner: Joi.number().required(),
    limitMarketingPromote: Joi.number(),
    isDownload: Joi.boolean(),
    isViewChart: Joi.boolean(),
    isOpenApi: Joi.boolean(),
  })

  validateRequest(req, next, schema)
}

const UpdatePackage = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    packageId,
    type,
    title,
    description,
    price,
    isFree,
    limitBanner,
    limitMarketingPromote,
    isDownload,
    isViewChart,
    isOpenApi,
  } = req.body
  updatePackageService({
    packageId,
    type,
    title,
    description,
    price,
    isFree,
    limitBanner,
    limitMarketingPromote,
    isDownload,
    isViewChart,
    isOpenApi,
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

const DeletePackageSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    packageId: Joi.string().required()
  })

  validateRequest(req, next, schema)
}

const DeletePackage = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    packageId
  } = req.body;
  deletePackageService({
    packageId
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

const GetPackageListSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    active: Joi.boolean(),
    isUsed: Joi.boolean(),
    page: Joi.number().required(),
    sort: Joi.string().required(),
    limit: Joi.number().required(),
  })

  validateRequest(req, next, schema)
}

const GetPackageList = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    active,
    isUsed,
    page,
    sort,
    limit
  } = req.body
  getPackageListService({
    active,
    isUsed,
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

const UpdateStatusPackageSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    packageId: Joi.string().required(),
    active: Joi.boolean().required()
  })

  validateRequest(req, next, schema)
}

const UpdateStatusPackage = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    packageId,
    active
  } = req.body;
  updateStatusPackageService({
    packageId,
    active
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
  CreatePackageSchema,
  CreatePackage,
  UpdatePackageSchema,
  UpdatePackage,
  DeletePackageSchema,
  DeletePackage,
  GetPackageList,
  UpdateStatusPackageSchema,
  UpdateStatusPackage,
  GetPackageListSchema
}