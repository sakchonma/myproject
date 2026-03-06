import {
  NextFunction,
  Request,
  Response
} from "express"
import Joi from "joi"
import validateRequest from "../../../middlewares/validateRequest"
import {
  listRoadmap as listRoadmapService,
  approveRoadmap as approveRoadmapService,
  roadmapSwap as roadmapSwapServices
} from "../../../services/admin/project/roadmapTemp"
import {
  GLOBAL_MESSAGES
} from "../../../consts/globalMessages"
import {
  loggerErrorApi
} from '../../../middlewares/log'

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
    projectTempId,
    page,
    sort,
    limit
  } = req.body
  listRoadmapService({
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

const ApproveRoadmapSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    statusApprove: Joi.array().required(),
    arrayRoadmapId: Joi.array().required(),
    text: Joi.string(),
  })

  validateRequest(req, next, schema)
}

const ApproveRoadmap = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    statusApprove,
    arrayRoadmapId,
    text
  } = req.body
  approveRoadmapService({
    statusApprove,
    arrayRoadmapId,
    text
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

const RoadmapSwapSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    listRoadmap: Joi.array()
      .items({
        roadmapId: Joi.string().required(),
        index: Joi.number()
          .integer()
          .min(0)
          .required(),
      })
      .strict()
  })
  validateRequest(req, next, schema)
}

const RoadmapSwap = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    listRoadmap,
  } = req.body
  roadmapSwapServices({ listRoadmap })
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
  ListRoadmapSchema,
  ListRoadmap,
  ApproveRoadmapSchema,
  ApproveRoadmap,
  RoadmapSwapSchema,
  RoadmapSwap
}