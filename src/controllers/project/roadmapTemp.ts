import {
  NextFunction,
  Request,
  Response
} from "express"
import Joi from "joi"
import validateRequest from "../../middlewares/validateRequest"
import {
  createRoadmap as createRoadmapService,
  updateRoadmap as updateRoadmapService,
  listRoadmap as listRoadmapService,
  deleteRoadmap as deleteRoadmapService,
} from "../../services/project/roadmapTemp"
import {
  GLOBAL_MESSAGES
} from "../../consts/globalMessages"
import {
  loggerErrorApi
} from '../../middlewares/log'

const CreateRoadMapSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    projectTempId: Joi.string().required(),
    header: Joi.string().required(),
    title: Joi.string().required(),
    description: Joi.string().required(),
    index: Joi.number().required(),
    isSuccess: Joi.boolean().required(),
    startDate: Joi.number().empty(),
    statusApprove: Joi.string().required(),
  })

  validateRequest(req, next, schema)
}

const CreateRoadmap = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const userId = user._id ? user._id : null
  const {
    projectTempId,
    header,
    title,
    description,
    index,
    isSuccess,
    startDate,
    statusApprove
  } = req.body
  createRoadmapService({
    userId,
    projectTempId,
    header,
    title,
    description,
    index,
    isSuccess,
    startDate,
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

const UpdateRoadMapSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    roadmapId: Joi.string().required(),
    header: Joi.string().required(),
    title: Joi.string().required(),
    description: Joi.string().required(),
    index: Joi.number().required(),
    isSuccess: Joi.boolean().required(),
    startDate: Joi.number().empty(),
    statusApprove: Joi.string().required(),
  })

  validateRequest(req, next, schema)
}

const UpdateRoadmap = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const userId = user._id ? user._id : null
  const {
    roadmapId,
    header,
    title,
    description,
    index,
    isSuccess,
    startDate,
    statusApprove
  } = req.body
  updateRoadmapService({
    roadmapId,
    userId,
    header,
    title,
    description,
    index,
    isSuccess,
    startDate,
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

const ListRoadmapSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    projectTempId: Joi.string().required(),
    page: Joi.number().required(),
    sort: Joi.string().empty(""),
    limit: Joi.number().empty("")
  })

  validateRequest(req, next, schema)
}

const ListRoadmap = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const userId = user._id ? user._id : null
  const {
    projectTempId,
    page,
    sort,
    limit
  } = req.body
  listRoadmapService({
    userId,
    projectTempId,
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

const DeleteRoadmapSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    roadmapId: Joi.string().required()
  })

  validateRequest(req, next, schema)
}

const DeleteRoadmap = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const userId = user._id ? user._id : null
  const {
    roadmapId,
  } = req.body
  deleteRoadmapService({
    roadmapId,
    userId,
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
  CreateRoadMapSchema,
  CreateRoadmap,
  UpdateRoadMapSchema,
  UpdateRoadmap,
  ListRoadmapSchema,
  ListRoadmap,
  DeleteRoadmapSchema,
  DeleteRoadmap
}