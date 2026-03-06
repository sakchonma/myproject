import {
  NextFunction,
  Request,
  Response
} from "express"

import Joi from "joi"

import { GLOBAL_MESSAGES } from "../../consts/globalMessages"
import { loggerErrorApi } from '../../middlewares/log'

import validateRequest from "../../middlewares/validateRequest"

// Services
import {
  projectBannerCreateServices,
  projectBannerSwapServices,
  projectListBannerAdminServices,
  projectDeleteBannerAdminServices,
  projectBannerUpdate as projectBannerUpdateService,
  projectBannerUpdateStatus as projectBannerUpdateStatusService,
  approveBanner as approveBannerService,
  projectAdminSwapListBannerServices,
} from '../../services/admin/banner'

// Validators Project Create banner
const ProjectBannerCreateSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    title: Joi.string()
      .trim()
      .min(5)
      .max(100)
      .required(),
    imageUrl: Joi.string().required(),
    size: Joi.string().required(),
    linkUrl: Joi.string().required(),
    type: Joi.string()
      .valid('header', 'footer', 'tournament')
      .required(),
    startAt: Joi.number().required(),
  })
  validateRequest(req, next, schema)
}

// Validators Project Swap banner
const ProjectBannerSwapSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    type: Joi.string().required(),
    listBanner: Joi.array()
      .items({
        bannerId: Joi.string().required(),
        index: Joi.number()
          .integer()
          .min(0)
          .required(),
      })
      .strict()
  })
  validateRequest(req, next, schema)
}

// Validators Project List banner admin
const ProjectBannerListAdminSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    type: Joi.string()
      .valid('header', 'footer', 'tournament'),
    active: Joi.boolean().strict().allow(null),
    page: Joi.number().required(),
    sort: Joi.string().required(),
    limit: Joi.number().required(),
  })
  validateRequest(req, next, schema)
}

// Validators Project delete banner admin
const ProjectBannerDeleteSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    bannerId: Joi.string().required(),
  })
  validateRequest(req, next, schema)
}

// Project Create banner
const ProjectAdminCreateBanner = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  projectBannerCreateServices({ ...req.body, address })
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

// Project Update banner
const ProjectAdminSwapBanner = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  projectBannerSwapServices({ ...req.body })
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

// Project List banner admin
const ProjectListBannerAdmin = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  projectListBannerAdminServices({ ...req.body })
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

// Project banner delete admin
const ProjectBannerDeleteAdmin = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  projectDeleteBannerAdminServices({ ...req.body })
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

const ProjectUpdateBannerSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    bannerId: Joi.string().required(),
    title: Joi.string().required(),
    linkUrl: Joi.string().required(),
    size: Joi.string().required(),
    imageUrl: Joi.string().required(),
    type: Joi.string().required(),
    startAt: Joi.number().empty(),
  })

  validateRequest(req, next, schema)
}

const ProjectUpdateBanner = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    bannerId,
    title,
    linkUrl,
    size,
    imageUrl,
    type,
    startAt
  } = req.body

  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  projectBannerUpdateService({
    bannerId,
    address,
    title,
    linkUrl,
    size,
    imageUrl,
    type,
    startAt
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

const ProjectUpdateBannerStatusSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    bannerId: Joi.string().required(),
    status: Joi.bool().required()
  })

  validateRequest(req, next, schema)
}

const ProjectUpdateBannerStatus = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    bannerId,
    status
  } = req.body
  projectBannerUpdateStatusService({
    bannerId,
    status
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

const ApproveBannerSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    arrayBanner: Joi.array().items({
      bannerId: Joi.string().required(),
      statusApprove: Joi.string().valid('Approve','Reject').required(),
      active: Joi.boolean().strict()
    }).required(),
  })

  validateRequest(req, next, schema)
}

const ApproveBanner = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    arrayBanner,
  } = req.body
  approveBannerService({
    arrayBanner,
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
// Project List banner admin
const ProjectAdminSwapListBanner = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const bannerType = req.params.type;
  projectAdminSwapListBannerServices(bannerType)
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
  ProjectBannerCreateSchema,
  ProjectAdminCreateBanner,
  ProjectBannerSwapSchema,
  ProjectAdminSwapBanner,
  ProjectBannerListAdminSchema,
  ProjectListBannerAdmin,
  ProjectBannerDeleteSchema,
  ProjectBannerDeleteAdmin,
  ProjectUpdateBannerSchema,
  ProjectUpdateBanner,
  ProjectUpdateBannerStatusSchema,
  ProjectUpdateBannerStatus,
  ApproveBannerSchema,
  ApproveBanner,
  ProjectAdminSwapListBanner,
}