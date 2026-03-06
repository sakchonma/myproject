import {
  NextFunction,
  Request,
  Response
} from "express"
import Joi from "joi"
import validateRequest from "../../middlewares/validateRequest"
import {
  createBlogProject as createBlogProjectService,
  updateBlogProject as updateBlogProjectService,
  deleteBlogProject as deleteBlogProjectService,
  listBlogProject as listBlogProjectService,
  detailBlogProject as detailBlogProjectService
} from "../../services/admin/blogProject"
import {
  GLOBAL_MESSAGES
} from "../../consts/globalMessages"
import {
  loggerErrorApi
} from '../../middlewares/log'

const CreateBlogProjectSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    title: Joi.string().required(),
    detail: Joi.string().required(),
    tags: Joi.array().required(),
    index: Joi.number().required(),
    imageUrl: Joi.string().required(),
  })

  validateRequest(req, next, schema)
}

const CreateBlogProject = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  const {
    title,
    detail,
    tags,
    index,
    imageUrl,
  } = req.body
  createBlogProjectService({
    address,
    title,
    detail,
    tags,
    index,
    imageUrl,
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

const UpdateBlogProjectSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    blogProjectId: Joi.string().required(),
    title: Joi.string().required(),
    detail: Joi.string().required(),
    tags: Joi.array().required(),
    active: Joi.boolean().required(),
    index: Joi.number().required(),
    imageUrl: Joi.string().required(),
  })

  validateRequest(req, next, schema)
}

const UpdateBlogProject = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  const {
    blogProjectId,
    title,
    detail,
    tags,
    active,
    index,
    imageUrl
  } = req.body
  updateBlogProjectService({
    blogProjectId,
    address,
    title,
    detail,
    tags,
    active,
    index,
    imageUrl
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

const DeleteBlogProjectSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    blogProjectId: Joi.string().required(),
  })

  validateRequest(req, next, schema)
}

const DeleteBlogProject = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  const {
    blogProjectId
  } = req.body
  deleteBlogProjectService({
    blogProjectId,
    address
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

const ListBlogProjectSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    page: Joi.number().empty(""),
    sort: Joi.string().required(),
    limit: Joi.number().required(),
  })

  validateRequest(req, next, schema)
}

const ListBlogProject = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  const {
    page,
    limit,
    sort
  } = req.body
  listBlogProjectService({
    page,
    limit,
    sort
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

const DetailBlogProject = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const id = req.params.id
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  detailBlogProjectService(
    id,
    address,
  ).then((result) => {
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
  CreateBlogProjectSchema,
  CreateBlogProject,
  UpdateBlogProjectSchema,
  UpdateBlogProject,
  DeleteBlogProjectSchema,
  DeleteBlogProject,
  ListBlogProjectSchema,
  ListBlogProject,
  DetailBlogProject
}