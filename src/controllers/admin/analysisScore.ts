import {
  NextFunction,
  Request,
  Response
} from "express"
import Joi from "joi"
import validateRequest from "../../middlewares/validateRequest"
import {
  GLOBAL_MESSAGES
} from "../../consts/globalMessages"
import {
  loggerErrorApi
} from '../../middlewares/log'
import {
  createSystemScore as createSystemScoreService,
  updateSystemScore as updateSystemScoreService,
  detailSystemScore as detailSystemScoreService
} from "../../services/admin/analysisScore"

const CreateSystemScoreSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    projectTempId: Joi.string().required(),
    paper_tokenomis: Joi.number().required(),
    paper_introduction: Joi.number().required(),
    paper_team: Joi.number().required(),
    paper_roadmap: Joi.number().required(),
    roadmap_period: Joi.number().required(),
    roadmap_detail: Joi.number().required(),
    roadmap_suitability: Joi.number().required(),
  })

  validateRequest(req, next, schema)
}

const CreateSystemScore = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    projectTempId,
    paper_tokenomis,
    paper_introduction,
    paper_team,
    paper_roadmap,
    roadmap_period,
    roadmap_detail,
    roadmap_suitability,
  } = req.body
  createSystemScoreService({
    projectTempId,
    paper_tokenomis,
    paper_introduction,
    paper_team,
    paper_roadmap,
    roadmap_period,
    roadmap_detail,
    roadmap_suitability,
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

const UpdateSystemScoreSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    projectTempId: Joi.string().required(),
    paper_tokenomis: Joi.number().required(),
    paper_introduction: Joi.number().required(),
    paper_team: Joi.number().required(),
    paper_roadmap: Joi.number().required(),
    roadmap_period: Joi.number().required(),
    roadmap_detail: Joi.number().required(),
    roadmap_suitability: Joi.number().required(),
  })

  validateRequest(req, next, schema)
}

const UpdateSystemScore = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    projectTempId,
    paper_tokenomis,
    paper_introduction,
    paper_team,
    paper_roadmap,
    roadmap_period,
    roadmap_detail,
    roadmap_suitability,
  } = req.body
  updateSystemScoreService({
    projectTempId,
    paper_tokenomis,
    paper_introduction,
    paper_team,
    paper_roadmap,
    roadmap_period,
    roadmap_detail,
    roadmap_suitability,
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

const DetailSystemScoreSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    projectTempId: Joi.string().required(),
  })

  validateRequest(req, next, schema)
}

const DetailSystemScore = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    projectTempId,
  } = req.body
  detailSystemScoreService({
    projectTempId,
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
  CreateSystemScoreSchema,
  CreateSystemScore,
  UpdateSystemScoreSchema,
  UpdateSystemScore,
  DetailSystemScoreSchema,
  DetailSystemScore
}