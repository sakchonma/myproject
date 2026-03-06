import {
  NextFunction,
  Request,
  Response
} from "express"

import Joi from "joi"

import { GLOBAL_MESSAGES } from "../../consts/globalMessages"
import { loggerErrorApi } from '../../middlewares/log'

import validateRequest from "../../middlewares/validateRequest"
import {
  createPermissionFeature as createPermissionFeatureService,
  deletePermissionFeature as deletePermissionFeatureService,
  getPermissionFeature as getPermissionFeatureService,
  updatePermissionFeature as updatePermissionFeatureService,
  setActivePermissionFeature as setActivePermissionFeatureService
} from "../../services/admin/permission"

const CreatePermissionFeatureSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    feature: Joi.string().required(),
  })
  validateRequest(req, next, schema)
}

const CreatePermissionFeature = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    feature
  } = req.body
  createPermissionFeatureService({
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

const UpdatePermissionFeatureSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    id: Joi.string().required(),
    feature: Joi.string().required(),
  })
  validateRequest(req, next, schema)
}

const UpdatePermissionFeature = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    id,
    feature
  } = req.body
  updatePermissionFeatureService({
    id,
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

const DeletePermissionFeature = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const id = req.params.id
  deletePermissionFeatureService({
    id,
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

const GetPermissionFeatureSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    page: Joi.number().empty(""),
    limit: Joi.number().required(),
    feature: Joi.string().empty(""),
    active: Joi.boolean()
  })
  validateRequest(req, next, schema)
}

const GetPermissionFeature = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    page,
    limit,
    feature,
    active
  } = req.body
  getPermissionFeatureService({
    page,
    limit,
    feature,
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

const SetActivePermissionFeatureSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    permissionFeatureId: Joi.string().required(),
  })
  validateRequest(req, next, schema)
}

const SetActivePermissionFeature = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    permissionFeatureId
  } = req.body
  setActivePermissionFeatureService({
    permissionFeatureId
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
  CreatePermissionFeatureSchema,
  CreatePermissionFeature,
  UpdatePermissionFeatureSchema,
  UpdatePermissionFeature,
  DeletePermissionFeature,
  GetPermissionFeatureSchema,
  GetPermissionFeature,
  SetActivePermissionFeatureSchema,
  SetActivePermissionFeature
}