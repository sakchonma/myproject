import {
  NextFunction,
  Request,
  Response
} from "express"
import Joi from "joi"
import validateRequest from "../middlewares/validateRequest"
import {
  GLOBAL_MESSAGES
} from "../consts/globalMessages"
import {
  loggerErrorApi
} from '../middlewares/log'
import {
  addProjectToVotingContest as addProjectToVotingContestService,
  deleteProjectToVotingContest as deleteProjectToVotingContestService,
  votingContestByAddressOwner as votingContestByAddressOwnerService,
  votingContestByProjectId as votingContestByProjectIdService,
  votingContestList as votingContestListService
} from "../services/votingContest"

const AddProjectVotingContestSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    votingContestId: Joi.string().required(),
    packageId: Joi.string().required(),
    projectId: Joi.string().required(),
  })

  validateRequest(req, next, schema)
}

const AddProjectVotingContest = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    votingContestId,
    packageId,
    projectId,
  } = req.body

  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  addProjectToVotingContestService({
    address,
    votingContestId,
    packageId,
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

const DeleteProjectVotingContestSchema = (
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

const DeleteProjectVotingContest = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    votingContestId,
    projectId,
  } = req.body
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  deleteProjectToVotingContestService({
    address,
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

const VotingContestListSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    project: Joi.string().required(),
    type: Joi.string().required()
  })

  validateRequest(req, next, schema)
}

const VotingContestList = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    project,
    type
  } = req.body
  votingContestListService({
    project,
    type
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

const VotingContestListByProjectIdSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    projectId: Joi.string().required(),
    page: Joi.number().required(),
    limit: Joi.number().required()
  })

  validateRequest(req, next, schema)
}

const VotingContestListByProjectId = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    page,
    projectId,
    limit
  } = req.body
  votingContestByProjectIdService({
    page,
    projectId,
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

const VotingContestByAddressSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    page: Joi.number().required(),
    limit: Joi.number().required()
  })

  validateRequest(req, next, schema)
}

const VotingContestByAddress = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    page,
    limit
  } = req.body

  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  votingContestByAddressOwnerService({
    page,
    address,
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

export {
  AddProjectVotingContestSchema,
  AddProjectVotingContest,
  DeleteProjectVotingContestSchema,
  DeleteProjectVotingContest,
  VotingContestList,
  VotingContestListSchema,
  VotingContestListByProjectId,
  VotingContestListByProjectIdSchema,
  VotingContestByAddressSchema,
  VotingContestByAddress
}