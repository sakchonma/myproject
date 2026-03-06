import {
  NextFunction,
  Request,
  Response
} from "express"
import Joi from "joi"
import { GLOBAL_MESSAGES } from "../consts/globalMessages"
import { loggerErrorApi } from '../middlewares/log'
import validateRequest from "../middlewares/validateRequest"

import {
  projectListBannerFooterServices,
  projectBannerHeader as projectBannerHeaderService,
  createOwnerBanner as createOwnerBannerService,
  updateOwnerBanner as updateOwnerBannerService,
  listBanner as listBannerService,
  deleteBanner as deleteBannerService,
  getCountDateBannerList as getCountDateBannerListService,
  listBannerByOwner as listBannerByOwnerService,
  bannerTournament as bannerTournamentService
} from '../services/banner'

const ProjectListBannerFooter = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  projectListBannerFooterServices()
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

const GetProjectBannerHeader = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  projectBannerHeaderService()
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

const CreateOwnderBannerSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    title: Joi.string().required(),
    imageUrl: Joi.string().required(),
    size: Joi.string().required(),
    linkUrl: Joi.string().required(),
    type: Joi.string()
      .valid('header', 'footer', 'tournament')
      .required(),
    startAt: Joi.number().empty(),
    statusApprove: Joi.string()
      .valid('Writing', 'Pending')
      .required(),
  })

  validateRequest(req, next, schema)
}

const CreateOwnderBanner = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    title,
    imageUrl,
    size,
    linkUrl,
    type,
    startAt,
    statusApprove
  } = req.body
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  createOwnerBannerService({
    address,
    title,
    imageUrl,
    size,
    linkUrl,
    type,
    startAt,
    statusApprove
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

const UpdateOwnderBannerSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    bannerId: Joi.string().required(),
    title: Joi.string().required(),
    imageUrl: Joi.string().required(),
    size: Joi.string().required(),
    linkUrl: Joi.string().required(),
    type: Joi.string()
      .valid('header', 'footer', 'tournament')
      .required(),
    startAt: Joi.number().required(),
    statusApprove: Joi.string()
      .valid('Writing', 'Pending')
      .required()
  })

  validateRequest(req, next, schema)
}

const UpdateOwnderBanner = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    bannerId,
    title,
    imageUrl,
    size,
    linkUrl,
    type,
    startAt,
    statusApprove,
  } = req.body
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  updateOwnerBannerService({
    address,
    bannerId,
    title,
    imageUrl,
    size,
    linkUrl,
    type,
    startAt,
    statusApprove,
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

const ListBannerSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    type: Joi.string()
      .valid('header', 'footer', 'tournament'),
    page: Joi.number().required(),
  })

  validateRequest(req, next, schema)
}

const ListBanner = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    type,
    page,
  } = req.body
  const {
    user
  }: any = req
  listBannerService({
    type,
    page,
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

const DeleteBannerSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    bannerId: Joi.string().required(),
    wantDelete: Joi.boolean().required(),
  })

  validateRequest(req, next, schema)
}

const DeleteBanner = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    bannerId,
    wantDelete,
  } = req.body

  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  deleteBannerService({
    bannerId,
    address,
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

const ListBannerByOwnerSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    active: Joi.boolean().required(),
  })

  validateRequest(req, next, schema)
}

const ListBannerByOwner = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    active,
  } = req.body
  
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  listBannerByOwnerService({
    address,
    active,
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

const CountBannerList = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  getCountDateBannerListService()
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

const BannerTournament = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  bannerTournamentService()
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
  GetProjectBannerHeader,
  ProjectListBannerFooter,
  CreateOwnderBannerSchema,
  CreateOwnderBanner,
  UpdateOwnderBannerSchema,
  UpdateOwnderBanner,
  ListBannerSchema,
  ListBanner,
  DeleteBannerSchema,
  DeleteBanner,
  CountBannerList,
  ListBannerByOwnerSchema,
  ListBannerByOwner,
  BannerTournament
}