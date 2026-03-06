import {
  NextFunction,
  Request,
  Response
} from "express"
import Joi from "joi"
import validateRequest from "../middlewares/validateRequest"
import {
  createTeamAndAdvisor as createTeamAndAdvisorService,
  updateTeamAndAdvisor as updateTeamAndAdvisorService,
  listTeamAndAdvisor as listTeamAndAdvisorService,
  deleteTeamAndAdvisor as deleteTeamAndAdvisorService
} from "../services/teamAndAdvisorTemp"
import {
  GLOBAL_MESSAGES
} from "../consts/globalMessages"
import {
  loggerErrorApi
} from '../middlewares/log'

const CreateTeamAndAdvisorSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    projectTempId: Joi.string().required(),
    name: Joi.string().required(),
    profileImg: Joi.string().required(),
    position: Joi.string().required(),
    contacts: Joi.array().min(1).required(),
    statusApprove: Joi.string().required(),
    index: Joi.number().required(),
  })

  validateRequest(req, next, schema)
}

const CreateTeamAndAdvisor = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  const {
    projectTempId,
    name,
    profileImg,
    position,
    contacts,
    statusApprove,
    index,
  } = req.body
  createTeamAndAdvisorService({
    address,
    projectTempId,
    name,
    profileImg,
    position,
    contacts,
    statusApprove,
    index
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

const UpdateTeamAndAdvisorSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    teamAndAdvisorId: Joi.string().required(),
    name: Joi.string().required(),
    profileImg: Joi.string().required(),
    position: Joi.string().required(),
    contacts: Joi.array().min(1).required(),
    statusApprove: Joi.string().required(),
    index: Joi.number().required(),
  })

  validateRequest(req, next, schema)
}

const UpdateTeamAndAdvisor = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  const {
    teamAndAdvisorId,
    name,
    profileImg,
    position,
    contacts,
    statusApprove,
    index,
  } = req.body
  updateTeamAndAdvisorService({
    teamAndAdvisorId,
    address,
    name,
    profileImg,
    position,
    contacts,
    statusApprove,
    index,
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

const ListTeamAndAdvisorSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    projectTempId: Joi.string().required(),
    page: Joi.number().empty(""),
    sort: Joi.string().empty(""),
    limit: Joi.number().empty("")
  })

  validateRequest(req, next, schema)
}

const ListTeamAndAdvisor = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  const {
    projectTempId,
    page,
    sort,
    limit
  } = req.body
  listTeamAndAdvisorService({
    projectTempId,
    page,
    address,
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

const DeleteTeamAndAdvisorSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    teamAndAdvisorId: Joi.string().required(),
    // wantDelete: Joi.boolean().required(),
  })

  validateRequest(req, next, schema)
}

const DeleteTeamAndAdvisor = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  const {
    teamAndAdvisorId,
    wantDelete
  } = req.body
  deleteTeamAndAdvisorService({
    teamAndAdvisorId,
    wantDelete,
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

export {
  CreateTeamAndAdvisorSchema,
  CreateTeamAndAdvisor,
  UpdateTeamAndAdvisorSchema,
  UpdateTeamAndAdvisor,
  ListTeamAndAdvisorSchema,
  ListTeamAndAdvisor,
  DeleteTeamAndAdvisorSchema,
  DeleteTeamAndAdvisor
}