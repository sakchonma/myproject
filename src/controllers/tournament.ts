import {
  NextFunction,
  Request,
  Response
} from "express"
import Joi from "joi"
import validateRequest from "../middlewares/validateRequest"
import {
  createTournament as createTournamentService,
  updateTournament as updateTournamentService,
  listOwnerTournament as listOwnerTournamentService,
  listTournament as listTournamentService,
  addParticipant as addParticipantService,
  deleteParticipant as deleteParticipantService,
  startTournament as startTournamentService,
  listParticipant as listParticipantService,
  detailTournament as detailTournamentService,
  setTeamWinTournament as setTeamWinTournamentService,
  listWinTournament as listWinTournamentService,
  payTeamWinTournament as payTeamWinTournamentService,
  cancelTournament as cancleTournamentService,
  chooseTeamTournament as chooseTeamTournamentService,
  getListRewardTournament as getListRewardTournamentService,
  withdrawRewardTournament as withdrawRewardTournament,
  closeBetTournament as closeBetTournamentService,
  setCurrentRound as setCurrentRoundService,
  checkRegister as checkRegisterService,
  listStageRound as listStageRoundService,
  listTablePointsScored as listTablePointsScoredService,
  getStageRound as getStageRoundService
} from "../services/tournament"
import {
  GLOBAL_MESSAGES
} from "../consts/globalMessages"
import {
  loggerErrorApi
} from '../middlewares/log'

const CreateTournamentSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    nameTournament: Joi.string().required(),
    description: Joi.string().required(),
    nameGame: Joi.string().required(),
    typeGame: Joi.string().required(),
    typeRegister: Joi.string().required(),
    startTimeForRegister: Joi.number().required(),
    isRequireVerifiedEmail: Joi.boolean().required(),
    reward: Joi.array().required(),
    limitParticipant: Joi.number(),
    thumbnail: Joi.string().required(),
    startTimeTournament: Joi.number().required(),
    bannerImg: Joi.string().required(),
    isBet: Joi.boolean(),
    maxRound: Joi.number(),
    linkArray: Joi.array(),
    rewardTokenAddress: Joi.string().empty(""),
    rewardTokenSymbol: Joi.string().empty(""),
  })

  validateRequest(req, next, schema)
}

const CreateTournament = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    nameTournament,
    description,
    nameGame,
    typeGame,
    typeRegister,
    startTimeForRegister,
    isRequireVerifiedEmail,
    reward,
    limitParticipant,
    thumbnail,
    startTimeTournament,
    bannerImg,
    isBet,
    maxRound,
    linkArray,
    rewardTokenAddress,
    rewardTokenSymbol
  } = req.body

  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  createTournamentService({
    address,
    nameTournament,
    description,
    nameGame,
    typeGame,
    typeRegister,
    startTimeForRegister,
    isRequireVerifiedEmail,
    reward,
    limitParticipant,
    thumbnail,
    startTimeTournament,
    bannerImg,
    isBet,
    maxRound,
    linkArray,
    rewardTokenAddress,
    rewardTokenSymbol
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

const UpdateTournamentSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    tournamentId: Joi.string().required(),
    nameTournament: Joi.string().required(),
    description: Joi.string().required(),
    nameGame: Joi.string().required(),
    typeRegister: Joi.string().required(),
    startTimeForRegister: Joi.number().required(),
    isRequireVerifiedEmail: Joi.boolean().required(),
    limitParticipant: Joi.number(),
    thumbnail: Joi.string().required(),
    startTimeTournament: Joi.number().required(),
    bannerImg: Joi.string().required(),
    maxRound: Joi.number(),
    linkArray: Joi.array(),
  })

  validateRequest(req, next, schema)
}

const UpdateTournament = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    tournamentId,
    nameTournament,
    description,
    nameGame,
    typeRegister,
    startTimeForRegister,
    isRequireVerifiedEmail,
    limitParticipant,
    thumbnail,
    startTimeTournament,
    bannerImg,
    maxRound,
    linkArray,
  } = req.body

  const {
    user
  }: any = req
  const address = user.address ? user.address : ""

  updateTournamentService({
    tournamentId,
    address,
    nameTournament,
    description,
    nameGame,
    typeRegister,
    startTimeForRegister,
    isRequireVerifiedEmail,
    limitParticipant,
    thumbnail,
    startTimeTournament,
    bannerImg,
    maxRound,
    linkArray,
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

const ListOwnerTournamentSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    typeGame: Joi.string().empty(""),
    page: Joi.number().required(),
    limit: Joi.number().required(),
    sort: Joi.string().required(),
    nameGame: Joi.string().empty(""),
    nameTournament: Joi.string().empty(""),
    isStart: Joi.boolean().empty(""),
    isEnd: Joi.boolean().empty(""),
    isPayReward: Joi.boolean().empty(""),
    isRequireVerifiedEmail: Joi.boolean().empty("")
  })

  validateRequest(req, next, schema)
}

const ListOwnerTournament = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    typeGame,
    page,
    limit,
    sort,
    nameGame,
    nameTournament,
    isStart,
    isEnd,
    isPayReward,
    isRequireVerifiedEmail
  } = req.body

  const {
    user
  }: any = req
  const address = user.address ? user.address : ""

  listOwnerTournamentService({
    address,
    typeGame,
    page,
    limit,
    sort,
    nameGame,
    nameTournament,
    isStart,
    isEnd,
    isPayReward,
    isRequireVerifiedEmail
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

const ListTournamentSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    typeGame: Joi.string().empty(""),
    page: Joi.number().required(),
    limit: Joi.number().required(),
    sort: Joi.string().required(),
    nameGame: Joi.string().empty(""),
    nameTournament: Joi.string().empty(""),
    isStart: Joi.boolean().empty(""),
    isEnd: Joi.boolean().empty(""),
    isActive: Joi.boolean().empty(""),
    isPayReward: Joi.boolean().empty(""),
    isRequireVerifiedEmail: Joi.boolean().empty("")
  })

  validateRequest(req, next, schema)
}

const ListTournament = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    typeGame,
    page,
    limit,
    sort,
    nameGame,
    nameTournament,
    isStart,
    isEnd,
    isActive,
    isPayReward,
    isRequireVerifiedEmail
  } = req.body

  listTournamentService({
    typeGame,
    page,
    limit,
    sort,
    nameGame,
    nameTournament,
    isStart,
    isActive,
    isEnd,
    isPayReward,
    isRequireVerifiedEmail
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

const AddParticipantSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    key: Joi.string().empty(""),
    userInGame: Joi.string().required(),
    nameInGame: Joi.string().required(),
    tournamentId: Joi.string().required(),
    discord: Joi.string().empty(""),
    telegram: Joi.string().empty(""),
  })

  validateRequest(req, next, schema)
}

const AddParticipant = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    key,
    userInGame,
    nameInGame,
    tournamentId,
    discord,
    telegram
  } = req.body
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  addParticipantService({
    address,
    key,
    userInGame,
    nameInGame,
    tournamentId,
    discord,
    telegram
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
    tournamentId: Joi.string().required(),
    participantId: Joi.string().required(),
  })

  validateRequest(req, next, schema)
}

const DeleteParticipant = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    tournamentId,
    participantId,
  } = req.body
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""

  deleteParticipantService({
    address,
    tournamentId,
    participantId,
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

const StartTournamentSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    tournamentId: Joi.string().required()
  })

  validateRequest(req, next, schema)
}

const StartTournament = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    tournamentId
  } = req.body
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""

  startTournamentService({
    address,
    tournamentId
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

const CancelTournamentSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    tournamentId: Joi.string().required()
  })

  validateRequest(req, next, schema)
}

const CancelTournament = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    tournamentId,
  } = req.body
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""

  cancleTournamentService({
    address,
    tournamentId,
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

const DetailTournamentSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    tournamentId: Joi.string().required(),
    round: Joi.number(),
  })

  validateRequest(req, next, schema)
}

const DetailTournament = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    tournamentId,
    round,
  } = req.body
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""

  detailTournamentService({
    tournamentId,
    round,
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

const ListParticipantSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    page: Joi.number().required(),
    limit: Joi.number().required(),
    sort: Joi.string().empty(""),
    sortBy: Joi.number().empty(""),
    isVerify: Joi.boolean().empty(""),
    nameInGame: Joi.string().empty(""),
    tournamentId: Joi.string().required(),
  })

  validateRequest(req, next, schema)
}

const ListParticipant = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    page,
    limit,
    sort,
    sortBy,
    isVerify,
    nameInGame,
    tournamentId,
  } = req.body

  listParticipantService({
    page,
    limit,
    sort,
    sortBy,
    isVerify,
    nameInGame,
    tournamentId,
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

const SetStageWinSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    tournamentId: Joi.string().required(),
    stageId: Joi.string().empty(""),
    score: Joi.array(),
    round: Joi.number()
  })

  validateRequest(req, next, schema)
}

const SetStageWin = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    tournamentId,
    stageId,
    score,
    round
  } = req.body
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""

  setTeamWinTournamentService({
    address,
    tournamentId,
    stageId,
    score,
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

const SetCurrentRoundSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    tournamentId: Joi.string().required(),
    currentRound: Joi.number().required(),
  })

  validateRequest(req, next, schema)
}

const SetCurrentRound = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    tournamentId,
    currentRound
  } = req.body
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""

  setCurrentRoundService({
    address,
    tournamentId,
    currentRound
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

const ListWinTournamentSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    tournamentId: Joi.string().required(),
  })

  validateRequest(req, next, schema)
}

const ListWinTournament = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    tournamentId,
  } = req.body

  listWinTournamentService({
    tournamentId,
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

const PayRewardTournamentSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    tournamentId: Joi.string().required(),
  })

  validateRequest(req, next, schema)
}

const PayRewardTournament = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    tournamentId,
  } = req.body
  payTeamWinTournamentService({
    tournamentId,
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

const ChooseTeamTournamentSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    stageId: Joi.string().required(),
    tournamentId: Joi.string().required(),
    participantId: Joi.string().required(),
    amount: Joi.number().required(),
  })

  validateRequest(req, next, schema)
}

const ChooseTeamTournament = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    stageId,
    tournamentId,
    participantId,
    amount,
  } = req.body
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  chooseTeamTournamentService({
    stageId,
    tournamentId,
    participantId,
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

const GetListRewardTournamentSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    page: Joi.number().required(),
    limit: Joi.number().required(),
  })

  validateRequest(req, next, schema)
}

const GetListRewardTournament = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    page,
    limit,
  } = req.body
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  getListRewardTournamentService({
    address,
    page,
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

const WithdrawRewardTournamentSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    stageId: Joi.string().required(),
    tournamentId: Joi.string().required(),
  })

  validateRequest(req, next, schema)
}

const WithdrawRewardTournament = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    stageId,
    tournamentId,
  } = req.body
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  withdrawRewardTournament({
    stageId,
    tournamentId,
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

const CloseBetTournamentSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    stageId: Joi.string().required(),
    tournamentId: Joi.string().required(),
  })

  validateRequest(req, next, schema)
}

const CloseBetTournament = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    stageId,
    tournamentId,
  } = req.body
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  closeBetTournamentService({
    stageId,
    tournamentId,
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

const CheckRegisterSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    tournamentId: Joi.string().required(),
  })

  validateRequest(req, next, schema)
}

const CheckRegister = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    tournamentId,
  } = req.body
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  checkRegisterService({
    tournamentId,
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

const GetStageByRoundSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    tournamentId: Joi.string().required(),
    round: Joi.number().required(),
  })

  validateRequest(req, next, schema)
}

const GetStageByRound = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    tournamentId,
    round
  } = req.body

  listStageRoundService(tournamentId, round).then((result) => {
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

const GetTableSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    tournamentId: Joi.string().required(),
    page: Joi.number().required(),
    sort: Joi.string().empty(""),
    limit: Joi.number().required(),
    userInGame: Joi.string().empty(""),
    nameInGame: Joi.string().empty(""),
  })

  validateRequest(req, next, schema)
}

const GetTable = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  listTablePointsScoredService({ ...req.body }).then((result) => {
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

const GetStage = async (
  req: Request,
  res: Response,
  next: NextFunction

) => {
  const tournamentId = req.params.tournamentId
  getStageRoundService(tournamentId).then((result) => {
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
  CreateTournamentSchema,
  CreateTournament,
  UpdateTournamentSchema,
  UpdateTournament,
  ListOwnerTournamentSchema,
  ListOwnerTournament,
  ListTournamentSchema,
  ListTournament,
  AddParticipantSchema,
  AddParticipant,
  DeleteParticipantSchema,
  DeleteParticipant,
  StartTournamentSchema,
  StartTournament,
  ListParticipantSchema,
  ListParticipant,
  DetailTournamentSchema,
  DetailTournament,
  SetStageWinSchema,
  SetStageWin,
  ListWinTournamentSchema,
  ListWinTournament,
  PayRewardTournamentSchema,
  PayRewardTournament,
  CancelTournamentSchema,
  CancelTournament,
  ChooseTeamTournamentSchema,
  ChooseTeamTournament,
  GetListRewardTournamentSchema,
  GetListRewardTournament,
  WithdrawRewardTournamentSchema,
  WithdrawRewardTournament,
  CloseBetTournamentSchema,
  CloseBetTournament,
  SetCurrentRoundSchema,
  SetCurrentRound,
  CheckRegisterSchema,
  CheckRegister,
  GetStageByRoundSchema,
  GetStageByRound,
  GetTableSchema,
  GetTable,
  GetStage
}