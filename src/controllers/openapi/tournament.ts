import {
  NextFunction,
  Request,
  Response
} from "express"
import Joi from "joi"
import validateRequest from "../../middlewares/validateRequest"
import {
  tournamentDetail as tournamentDetailService,
  listParticipant as listParticipantService,
  deleteParticipant as deleteParticipantService,
  confirmParticipant as confirmParticipantService,
  setScoreFreeForAll as setScoreFreeForAllService,
} from "../../services/openapi/tournament"
import {
  GLOBAL_MESSAGES
} from "../../consts/globalMessages"
import {
  loggerErrorApi
} from '../../middlewares/log'

const TournamentDetailSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    apiKey: Joi.string().required(),
    round: Joi.number().required()
  })

  validateRequest(req, next, schema)
}

const TournamentDetail = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const apiKey = req.query.apiKey
  const round = req.query.round
  tournamentDetailService({
    apiKey,
    round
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

const ListParticipantSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    apiKey: Joi.string().required()
  })

  validateRequest(req, next, schema)
}

const ListParticipant = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const apiKey = req.query.apiKey
  listParticipantService({
    apiKey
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

const DeleteParticipantSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    apiKey: Joi.string().required(),
    address: Joi.string().required()
  })

  validateRequest(req, next, schema)
}

const DeleteParticipant = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    apiKey,
    address
  } = req.body
  deleteParticipantService({
    apiKey,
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

const ConfirmParticipantSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    apiKey: Joi.string().required(),
    addressArray: Joi.array().required()
  })

  validateRequest(req, next, schema)
}

const ConfirmParticipant = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    apiKey,
    addressArray
  } = req.body

  confirmParticipantService({
    apiKey,
    addressArray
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

const SetScoreFreeForAllSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    apiKey: Joi.string().required(),
    round: Joi.number().empty(""),
    arrayScore: Joi.array().required()
  })

  validateRequest(req, next, schema)
}

const SetScoreFreeForAll = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    apiKey,
    round,
    arrayScore
  } = req.body

  setScoreFreeForAllService({
    apiKey,
    round,
    arrayScore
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
  TournamentDetailSchema,
  TournamentDetail,
  ListParticipantSchema,
  ListParticipant,
  DeleteParticipantSchema,
  DeleteParticipant,
  ConfirmParticipantSchema,
  ConfirmParticipant,
  SetScoreFreeForAllSchema,
  SetScoreFreeForAll
}