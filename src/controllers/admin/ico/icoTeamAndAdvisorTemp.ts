import {
  NextFunction,
  Request,
  Response
} from "express"
import Joi from "joi"
import validateRequest from "../../../middlewares/validateRequest"
import {
  approveIcoTeamAndAdvisorTemp as approveIcoTeamAndAdvisorTempService,
  detailIcoTeamAndAdvisorTemp as detailIcoTeamAndAdvisorTempService,
  listIcoTeamAndAdvisorTemp as listIcoTeamAndAdvisorTempService,
} from "../../../services/admin/ico/icoTeamAndAdvisorTemp"
import {
  GLOBAL_MESSAGES
} from "../../../consts/globalMessages"
import {
  loggerErrorApi
} from '../../../middlewares/log'

const ApproveIcoTeamAndAdvisorTempSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    statusApprove: Joi.array().required(),
    arrayIcoTeamAndAdvisorId: Joi.array().required(),
    text: Joi.string().allow(""),
  })

  validateRequest(req, next, schema)
}

const ApproveIcoTeamAndAdvisorTemp = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    statusApprove,
    arrayIcoTeamAndAdvisorId,
    text
  } = req.body
  approveIcoTeamAndAdvisorTempService({
    statusApprove,
    arrayIcoTeamAndAdvisorId,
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

const DetailIcoTeamAndAdvisorTempSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    icoTempTeamAndAdvisorId: Joi.string().required(),
  })

  validateRequest(req, next, schema)
}

const DetailIcoTeamAndAdvisorTemp = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    icoTempTeamAndAdvisorId
  } = req.body
  detailIcoTeamAndAdvisorTempService({
    icoTempTeamAndAdvisorId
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

const ListIcoTeamAndAdvisorTempSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    icoTempId: Joi.string().required(),
    page: Joi.number().empty(""),
    sort: Joi.string().empty(""),
    limit: Joi.number().empty("")
  })

  validateRequest(req, next, schema)
}

const ListIcoTeamAndAdvisorTemp = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    icoTempId,
    page,
    sort,
    limit,
  } = req.body
  listIcoTeamAndAdvisorTempService({
    icoTempId,
    page,
    sort,
    limit,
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
  ApproveIcoTeamAndAdvisorTempSchema,
  ApproveIcoTeamAndAdvisorTemp,
  DetailIcoTeamAndAdvisorTempSchema,
  DetailIcoTeamAndAdvisorTemp,
  ListIcoTeamAndAdvisorTempSchema,
  ListIcoTeamAndAdvisorTemp,
}