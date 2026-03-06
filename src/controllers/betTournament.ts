import {
  NextFunction,
  Request,
  Response
} from "express"
import Joi from "joi"
import validateRequest from "../middlewares/validateRequest"
import {
  listBetTour as listBetTourService,
  chooseTeam as chooseTeamService,
  listRewardBet as listRewardBetService,
  detailBetTour as detailBetTourService
} from "../services/betTournament"
import {
  GLOBAL_MESSAGES
} from "../consts/globalMessages"
import {
  loggerErrorApi
} from '../middlewares/log'

const ListBetTourSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    page: Joi.number().empty(""),
    sort: Joi.string().required(),
    limit: Joi.number().required(),
  })

  validateRequest(req, next, schema)
}

const ListBetTour = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    page,
    sort,
    limit,
  } = req.body
  listBetTourService({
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

const ChooseTeamSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    betTournamentId: Joi.string().required(),
    teamId: Joi.string().required(),
    amount: Joi.number().required(),
  })

  validateRequest(req, next, schema)
}

const ChooseTeam = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    betTournamentId,
    teamId,
    amount,
  } = req.body
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  chooseTeamService({
    betTournamentId,
    teamId,
    address,
    amount,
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

const ListRewardBetSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    address: Joi.string().required(),
  })

  validateRequest(req, next, schema)
}

const ListRewardBet = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    address,
  } = req.body
  listRewardBetService({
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

const GetDetailTournamentSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    betTournamentId: Joi.string().required(),
    address: Joi.string().empty(""),
  })

  validateRequest(req, next, schema)
}

const GetDetailTournament = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    betTournamentId,
    address,
  } = req.body
  detailBetTourService({
    betTournamentId,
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

export {
  ChooseTeamSchema,
  ChooseTeam,
  ListBetTourSchema,
  ListBetTour,
  ListRewardBetSchema,
  ListRewardBet,
  GetDetailTournamentSchema,
  GetDetailTournament
}