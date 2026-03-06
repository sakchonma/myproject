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
  listVotingContest as listVotingContestService,
  detailVotingContest as detailVotinContestService,
  pullVotingContest as pullVotingContestService,
  updateVotingContest as updateVotingContestService,
  createVotingContest as createVotingContestService,
  createVotingContestByDate as createVotingContestByDateService,
  createVotingContestPackage as createVotingContestPackageService
} from "../../services/admin/votingContest"

const ListVotingContestSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    type: Joi.string().required(),
    page: Joi.number().required(),
    limit: Joi.number().required(),
  })

  validateRequest(req, next, schema)
}

const ListVotingContest = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    type,
    page,
    limit,
  } = req.body
  listVotingContestService({
    type,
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

const DetailVotingContest = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const id = req.params.id
  detailVotinContestService(
    id
  ).then((result) => {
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

const PullProjectVotingContestSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    votingContestId: Joi.string().required(),
    projectId: Joi.string().required(),
  })

  validateRequest(req, next, schema)
}

const PullProjectVotingContest = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    votingContestId,
    projectId,
  } = req.body
  pullVotingContestService({
    votingContestId,
    projectId,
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

const UpdateVotingContestSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    contestId: Joi.string().required(),
    startDate: Joi.number().min(1000000000000).max(9999999999999).required(),
    endDate: Joi.number().min(1000000000000).max(9999999999999).required()
  })

  validateRequest(req, next, schema)
}

const UpdateVotingContest = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    contestId,
    startDate,
    endDate
  } = req.body
  updateVotingContestService({
    contestId,
    startDate,
    endDate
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

const VotingContestSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    packageId: Joi.string().required(),
    startDate: Joi.number().min(1000000000000).max(9999999999999).required(),
  })

  validateRequest(req, next, schema)
}

const VotingContest = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    packageId,
    startDate
  } = req.body
  createVotingContestService({
    packageId,
    startDate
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

const CreateVotingContestByDateSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    startDate: Joi.number().required(),
    endDate: Joi.number().required()
  })

  validateRequest(req, next, schema)
}

const CreateVotingContestByDate = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    startDate,
    endDate
  } = req.body
  createVotingContestByDateService({
    startDate,
    endDate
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

const CreateVotingContestPackageSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    typeDate: Joi.number().required(),
    typeText: Joi.string().valid('d', 'm').required(),
    title: Joi.string().required(),
    description: Joi.array().required(),
    price: Joi.number().required(),
    isFree: Joi.boolean(),
    limitBanner: Joi.number().required(),
    limitMarketingPromote: Joi.number().required(),
    isDownload: Joi.boolean(),
    isViewChart: Joi.boolean(),
    isOpenApi: Joi.boolean(),
    contest: Joi.array().required()
  })

  validateRequest(req, next, schema)
}

const CreateVotingContestPackage = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    typeDate,
    typeText,
    title,
    description,
    price,
    isFree,
    limitBanner,
    limitMarketingPromote,
    isDownload,
    isViewChart,
    isOpenApi,
    contest
  } = req.body
  createVotingContestPackageService({
    typeDate,
    typeText,
    title,
    description,
    price,
    isFree,
    limitBanner,
    limitMarketingPromote,
    isDownload,
    isViewChart,
    isOpenApi,
    contest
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
  ListVotingContestSchema,
  ListVotingContest,
  DetailVotingContest,
  PullProjectVotingContestSchema,
  PullProjectVotingContest,
  UpdateVotingContest,
  UpdateVotingContestSchema,
  VotingContest,
  VotingContestSchema,
  CreateVotingContestByDate,
  CreateVotingContestByDateSchema,
  CreateVotingContestPackageSchema,
  CreateVotingContestPackage
}