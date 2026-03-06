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
  listReward as listRewardService,
  withdrawReward as withdrawRewardService,
  listHistory as listHistoryService,
  detailHistory as detailHistoryService
} from "../services/reward"

const ListRewardSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    address: Joi.string(),
  })
  validateRequest(req, next, schema)
}

const ListReward = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  // const {
  //   address,
  // } = req.body
  listRewardService({
    address,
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

const WithdrawRewardSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    votingContestId: Joi.string().required(),
  })

  validateRequest(req, next, schema)
}

const WithdrawReward = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  const {
    votingContestId,
  } = req.body
  withdrawRewardService({
    address,
    votingContestId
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

const ListHistorySchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    page: Joi.number().required(),
    sort: Joi.string().required(),
    limit: Joi.number().required(),
  })
  validateRequest(req, next, schema)
}

const ListHistory = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  const {
    page,
    sort,
    limit
  } = req.body
  listHistoryService({
    address,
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

const DetailHistorySchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    votingContestId: Joi.string().required(),
  })
  validateRequest(req, next, schema)
}

const DetailHistory = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  const {
    votingContestId
  } = req.body
  detailHistoryService({
    address,
    votingContestId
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
  ListRewardSchema,
  ListReward,
  WithdrawRewardSchema,
  WithdrawReward,
  ListHistorySchema,
  ListHistory,
  DetailHistorySchema,
  DetailHistory
}