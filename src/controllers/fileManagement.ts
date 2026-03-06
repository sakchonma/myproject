import {
  GLOBAL_MESSAGES
} from "../consts/globalMessages"
import {
  loggerErrorApi
} from "../middlewares/log"
import {
  uploadFileToProfile,
  uploadFileToS3,
  changeUrlName,
  migrateAllFileFolder,
  migrateMediaTypeAndExtension,
} from "../services/file"
import {
  NextFunction,
  Request,
  Response
} from "express"
import Joi from "joi"
import validateRequest from "../middlewares/validateRequest"

interface MulterRequest extends Request {
  files: any;
}

const UploadFileToProfiles = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const id = req.params.id;
  const file = (req as MulterRequest).files;
  uploadFileToProfile(id, file)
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

const UploadFileToS3 = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const id = req.params.id
  const folder = req.params.folder
  const file = (req as MulterRequest).files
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

const ChangeUrlNameSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    tableName: Joi.string(),
    fieldName: Joi.string(),
    oldText: Joi.string(),
    newText: Joi.string(),
  })
  validateRequest(req, next, schema)
}

const ChangeUrlName = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    tableName,
    fieldName,
    oldText,
    newText
  } = req.body
  changeUrlName({
    tableName,
    fieldName,
    oldText,
    newText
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

const MigrateAllFileFolder = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  migrateAllFileFolder()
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

const MigrateMediaTypeAndExtension = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  migrateMediaTypeAndExtension()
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
  UploadFileToProfiles,
  UploadFileToS3,
  ChangeUrlNameSchema,
  ChangeUrlName,
  MigrateAllFileFolder,
  MigrateMediaTypeAndExtension,
}