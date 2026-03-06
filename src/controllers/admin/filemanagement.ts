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
import {
  getFileFromS3,
  uploadFileToS3,
} from "../../services/file"

import Joi from "joi"
import validateRequest from "../../middlewares/validateRequest"
import {
  getFileList,
  getFolderList,
  getMediaList
} from "../../services/admin/file"

interface MulterRequest extends Request {
  files: any;
}

const UploadFileToS3 = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const id = req.params.id;
  const folder = req.params.folder;
  const file = (req as MulterRequest).files;
  uploadFileToS3(id, folder, file)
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

const GetFileFromS3PaginationSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    folder: Joi.string().required(),
    page: Joi.number().required(),
    limit: Joi.number().required(),
    sort: Joi.string().required(),
  })
  validateRequest(req, next, schema)
}

const GetFileFromS3Pagination = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    folder,
    page,
    limit,
    sort
  } = req.body
  getFileList({
    folder,
    page,
    limit,
    sort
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

const GetFileFromS3 = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const folder = req.params.folder
  getFileFromS3(folder)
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

const GetFolderSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    page: Joi.number().required(),
    limit: Joi.number().required(),
  })
  validateRequest(req, next, schema)
}

const GetFolder = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    page,
    limit,
  } = req.body
  getFolderList({
    page,
    limit,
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

const GetMediaSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    mediaType: Joi.string().required(),
    folder: Joi.string().required(),
    sort: Joi.string().required(),
    page: Joi.number().required(),
    limit: Joi.number().required(),
  })
  validateRequest(req, next, schema)
}

const GetMedia = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    mediaType,
    folder,
    page,
    limit,
  } = req.body
  getMediaList({
    mediaType,
    folder,
    page,
    limit,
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
  GetFileFromS3,
  GetFileFromS3Pagination,
  GetFileFromS3PaginationSchema,
  GetFolderSchema,
  GetFolder,
  GetMediaSchema,
  GetMedia
}