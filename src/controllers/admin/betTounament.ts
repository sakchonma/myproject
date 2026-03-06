import {
  NextFunction,
  Request,
  Response
} from "express"
import Joi from "joi"
import validateRequest from "../../middlewares/validateRequest"
import {
  createBetTour as createBetTourService,
  updateBetTour as updateBetTourService,
  listBetTour as listBetTourService,
  setTeamWin as setTeamWinService,
  updateStatusBetTournament as updateStatusBetTournamentService
} from "../../services/admin/betTournament"
import {
  GLOBAL_MESSAGES
} from "../../consts/globalMessages"
import {
  loggerErrorApi
} from '../../middlewares/log'

const CreateBetTourSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    nameTournament: Joi.string().required(),
    urlVideo: Joi.string().required().allow(""),
    team: Joi.array().required(),
    startAt: Joi.number().required(),
    endAt: Joi.number().required(),
    image: Joi.string().required(),
    imageToken: Joi.string().required(),
    round: Joi.string().required(),
    competition: Joi.string().required(),
    description: Joi.string().required(),
    descriptionVideo: Joi.string().required(),
    titleVideo: Joi.string().required(),
  })

  validateRequest(req, next, schema)
}

const CreateBetTour = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    nameTournament,
    urlVideo,
    team,
    startAt,
    endAt,
    image,
    imageToken,
    round,
    competition,
    description,
    descriptionVideo,
    titleVideo,
  } = req.body
  createBetTourService({
    nameTournament,
    urlVideo,
    team,
    startAt,
    endAt,
    image,
    imageToken,
    round,
    competition,
    description,
    descriptionVideo,
    titleVideo,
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

const UpdateBetTourSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    betTournamentId: Joi.string().required(),
    nameTournament: Joi.string().required(),
    urlVideo: Joi.string().required().allow(""),
    team: Joi.array().required(),
    startAt: Joi.number().required(),
    endAt: Joi.number().required(),
    image: Joi.string().required(),
    imageToken: Joi.string().required(),
    round: Joi.string().required(),
    competition: Joi.string().required(),
    description: Joi.string().required(),
    descriptionVideo: Joi.string().required(),
    titleVideo: Joi.string().required(),
  })

  validateRequest(req, next, schema)
}

const UpdateBetTour = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    betTournamentId,
    nameTournament,
    urlVideo,
    team,
    startAt,
    endAt,
    image,
    imageToken,
    round,
    competition,
    description,
    descriptionVideo,
    titleVideo,
  } = req.body
  updateBetTourService({
    betTournamentId,
    nameTournament,
    urlVideo,
    team,
    startAt,
    endAt,
    image,
    imageToken,
    round,
    competition,
    description,
    descriptionVideo,
    titleVideo,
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

const ListBetTourSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    page: Joi.number().empty(""),
    sort: Joi.string().required(),
    limit: Joi.number().required(),
    active: Joi.boolean()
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
    active
  } = req.body
  listBetTourService({
    page,
    sort,
    limit,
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

const SetTeamWinSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    betTournamentId: Joi.string().required(),
    teamId: Joi.string().required(),
  })

  validateRequest(req, next, schema)
}

const SetTeamWin = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    betTournamentId,
    teamId,
  } = req.body
  setTeamWinService({
    betTournamentId,
    teamId,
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

const UpdateStatusBetTournamentSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    betTournamentId: Joi.string().required(),
    active: Joi.boolean().required()
  })

  validateRequest(req, next, schema)
}

const UpdateStatusBetTournament = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    betTournamentId,
    active
  } = req.body;
  updateStatusBetTournamentService({
    betTournamentId,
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

export {
  CreateBetTourSchema,
  CreateBetTour,
  UpdateBetTourSchema,
  UpdateBetTour,
  ListBetTourSchema,
  ListBetTour,
  SetTeamWinSchema,
  SetTeamWin,
  UpdateStatusBetTournamentSchema,
  UpdateStatusBetTournament
}