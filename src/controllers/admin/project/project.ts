import {
  NextFunction,
  Request,
  Response
} from "express"
import Joi from "joi"
import validateRequest from "../../../middlewares/validateRequest"
import {
  setActiveProject as setActiveProjectService,
  setActiveAllProject as setActiveAllProjectService
} from "../../../services/admin/project/project"
import {
  GLOBAL_MESSAGES
} from "../../../consts/globalMessages"
import {
  loggerErrorApi
} from '../../../middlewares/log'


const setActiveProjectSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    projectId: Joi.string().required(),
    active: Joi.boolean().required(),
  })

  validateRequest(req, next, schema)
}

const setActiveProject = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  const {
    projectId,
    active
  } = req.body
  setActiveProjectService({
    projectId,
    active,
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

const setActiveAllProject = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  setActiveAllProjectService({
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

export {
  setActiveProjectSchema,
  setActiveProject,
  setActiveAllProject
}