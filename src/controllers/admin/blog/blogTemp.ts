import { NextFunction, Request, Response } from "express"
import Joi from "joi"
import validateRequest from "../../../middlewares/validateRequest"
import { GLOBAL_MESSAGES } from "../../../consts/globalMessages"
import { loggerErrorApi } from "../../../middlewares/log"
import {
  updateStatusBlog as updateStatusBlogService,
  detailBlogTemp as detailBlogTempService,
  listBlogTemp as listBlogTempService,
  updateBlogTemp as updateBlogTempService,
  deleteBlogTemp as deleteBlogTempService,
  banBlogTemp as banBlogTempService,
  highlightBlogTemp as highlightBlogTempService
} from "../../../services/admin/blog/blogTemp"

const UpdateStatusBlogSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    blogTemp: Joi.string().required(),
    status: Joi.string().required(),
    text: Joi.string().required(),
    statusBlog: Joi.string().required()
  })
  validateRequest(req, next, schema)
}

const UpdateStatusBlog = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  updateStatusBlogService({ ...req.body })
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

const DetailBlogTemp = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    blogTempId,
  } = req.params
  detailBlogTempService(
    blogTempId,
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

const ListBlogTempSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    title: Joi.string().empty(""),
    shortDescription: Joi.string().empty(""),
    statusApprove: Joi.string().empty(""),
    type: Joi.string().empty(""),
    sort: Joi.string().empty(""),
    page: Joi.number().required(),
    limit: Joi.number().required(),
  })

  validateRequest(req, next, schema)
}

const ListBlogTemp = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    title,
    shortDescription,
    statusApprove,
    type,
    sort,
    page,
    limit
  } = req.body
  listBlogTempService({
    title,
    shortDescription,
    statusApprove,
    type,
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

const UpdateBlogTempSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    blogTempId: Joi.string().required(),
    title: Joi.string(),
    body: Joi.string(),
    type: Joi.array(),
    countChar: Joi.number(),
    statusApprove: Joi.string(),
    tag: Joi.array(),
    image: Joi.string(),
    shortDescription: Joi.string()
  })

  validateRequest(req, next, schema)
}

const UpdateBlogTemp = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    blogTempId,
    title,
    body,
    type,
    countChar,
    statusApprove,
    tag,
    image,
    shortDescription
  } = req.body
  updateBlogTempService({
    blogTempId,
    title,
    body,
    type,
    countChar,
    statusApprove,
    tag,
    image,
    shortDescription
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

const DeleteBlogTempSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    blogTempId: Joi.string().required(),
  })
  validateRequest(req, next, schema)
}

const DeleteBlogTemp = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    blogTempId,
  } = req.body
  deleteBlogTempService({ blogTempId })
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

const BanBlogTempSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    blogTempId: Joi.string().required(),
    isBan: Joi.boolean().required(),
  })
  validateRequest(req, next, schema)
}

const BanBlogTemp = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    blogTempId,
    isBan,
  } = req.body
  banBlogTempService({
    blogTempId,
    isBan
  })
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

const HighlightBlogTempSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    blogTempId: Joi.string().required()
  })
  validateRequest(req, next, schema)
}

const HighlightBlogTemp = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    blogTempId
  } = req.body
  highlightBlogTempService({
    blogTempId
  })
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
  UpdateStatusBlogSchema,
  UpdateStatusBlog,
  DetailBlogTemp,
  ListBlogTempSchema,
  ListBlogTemp,
  UpdateBlogTempSchema,
  UpdateBlogTemp,
  DeleteBlogTempSchema,
  DeleteBlogTemp,
  BanBlogTempSchema,
  BanBlogTemp,
  HighlightBlogTempSchema,
  HighlightBlogTemp
}