import {
  NextFunction,
  Request,
  Response
} from "express"
import Joi from "joi"
import {
  GLOBAL_MESSAGES
} from "../consts/globalMessages"
import validateRequest from "../middlewares/validateRequest"
import {
  loggerErrorApi
} from "../middlewares/log"
import {
  createVote as createVoteService,
  getVoteProjectAnalytics as getVoteProjectAnalyticsService,
  listUserProject as listUserProjectService
} from "../services/vote"

const CreateVoteSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    votingContestId: Joi.string().required(),
    projectId: Joi.string().required(),
    tokenAnalyze: Joi.number().required(),
    roadmap: Joi.number().required(),
    marketing: Joi.number().required(),
    paper: Joi.number().required(),
    social: Joi.number().required(),
    prodWeb: Joi.number().required(),
    devAdvisor: Joi.number().required(),
    userVolume: Joi.number().required(),
  })

  validateRequest(req, next, schema)
}

const CreateVote = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    votingContestId,
    projectId,
    tokenAnalyze,
    roadmap,
    marketing,
    paper,
    social,
    prodWeb,
    devAdvisor,
    userVolume,
  } = req.body
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  createVoteService({
    votingContestId,
    projectId,
    address,
    tokenAnalyze,
    roadmap,
    marketing,
    paper,
    social,
    prodWeb,
    devAdvisor,
    userVolume,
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

const GetVoteAnalytics = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const projectId = req.params.projectId;
  getVoteProjectAnalyticsService({
    projectId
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

const ListUserSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    userType: Joi.required(),
    project: Joi.string().required(),
    page: Joi.number().required(),
    limit: Joi.number().required()
  })

  validateRequest(req, next, schema)
}

const ListUser = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    userType,
    page,
    limit,
    project
  } = req.body

  listUserProjectService({
    userType,
    page,
    limit,
    project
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
  CreateVoteSchema,
  CreateVote,
  GetVoteAnalytics,
  ListUser,
  ListUserSchema
}