import {
  NextFunction,
  Request,
  Response
} from "express"
import Joi from "joi"
import { GLOBAL_MESSAGES } from "../../../consts/globalMessages"
import { loggerErrorApi } from "../../../middlewares/log"
import validateRequest from "../../../middlewares/validateRequest"
import {
  createSeoPage as createSeoPageService,
  updateSeoPage as updateSeoPageService,
  deleteSeoPage as deleteSeoPageService,
  activeSeoPage as activeSeoPageService,
  listSeoPage as listSeoPageService,
  listAllSeoPage as listAllSeoPageService
} from "../../../services/admin/seo/page"

const CreateSeoPageSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    name: Joi.string().required(),
    url: Joi.string().required(),
    type: Joi.string().required(),
    active: Joi.boolean().required()
  })
  validateRequest(req, next, schema)
}

const CreateSeoPage = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    name,
    url,
    type,
    active
  } = req.body

  createSeoPageService({
    name,
    url,
    type,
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

const UpdateSeoPageSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    name: Joi.string().optional(),
    url: Joi.string().optional(),
    type: Joi.string().optional(),
    pageId: Joi.string().required()
  })
  validateRequest(req, next, schema)
}

const UpdateSeoPage = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    name,
    url,
    type,
    pageId
  } = req.body

  updateSeoPageService({
    name,
    url,
    type,
    pageId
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

const DeleteSeoPage = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    id,
  } = req.params

  deleteSeoPageService(id).then((result) => {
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

const ActiveSeoPageSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    active: Joi.boolean().required(),
    pageId: Joi.string().required()
  })
  validateRequest(req, next, schema)
}

const ActiveSeoPage = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    active,
    pageId
  } = req.body

  activeSeoPageService({
    active,
    pageId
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

const ListSeoPageSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    active: Joi.boolean().empty(""),
    name: Joi.string().empty(""),
    type: Joi.string().empty(""),
    limit: Joi.number().required(),
    page: Joi.number().required(),
    sort: Joi.string().empty("")
  })
  validateRequest(req, next, schema)
}

const ListSeoPage = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    active,
    limit,
    name,
    page,
    sort,
    type
  } = req.body

  listSeoPageService({
    active,
    limit,
    name,
    page,
    sort,
    type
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

const ListAllSeoPage = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  listAllSeoPageService().then((result) => {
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
  CreateSeoPageSchema,
  CreateSeoPage,
  UpdateSeoPageSchema,
  UpdateSeoPage,
  DeleteSeoPage,
  ActiveSeoPageSchema,
  ActiveSeoPage,
  ListSeoPageSchema,
  ListSeoPage,
  ListAllSeoPage
}