import {
  NextFunction,
  Request,
  Response
} from "express"
import Joi from "joi"
import validateRequest from "../../middlewares/validateRequest"
import {
  updateStatusJudges as updateStatusJudgesService,
  judgesDetail as judgesDetailService,
  judgesProfileList as judgesProfileListService
} from "../../services/admin/judges"
import {
  GLOBAL_MESSAGES
} from "../../consts/globalMessages"
import {
  loggerErrorApi
} from "../../middlewares/log"

const UpdateStatusSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    judgesId: Joi.string().required(),
    status: Joi.string().required()
  })

  validateRequest(req, next, schema)
}

const UpdateStatusJudges = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    judgesId,
    status,
  } = req.body
  updateStatusJudgesService({
    judgesId,
    status,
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

const JudgesDetail = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const address = req.params.address
  judgesDetailService({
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

const ListJudgsProfileSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    status: Joi.string().required(),
    page: Joi.number().required(),
  })

  validateRequest(req, next, schema)
}

const ListJudgsProfile = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    status,
    page
  } = req.body
  judgesProfileListService({
    page,
    status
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
  UpdateStatusJudges,
  UpdateStatusSchema,
  JudgesDetail,
  ListJudgsProfileSchema,
  ListJudgsProfile
}