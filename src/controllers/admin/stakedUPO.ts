import {
  NextFunction,
  Request,
  Response
} from "express"
import Joi from "joi"
import validateRequest from "../../middlewares/validateRequest"
import {
  createStaked as createStakedService,
  updateStaked as updateStakedService,
  updateDepositFromContract as updateDepositFromContractService,
} from "../../services/admin/stakedUPO"
import {
  GLOBAL_MESSAGES
} from "../../consts/globalMessages"
import {
  loggerErrorApi
} from '../../middlewares/log'

const CreateStakedSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    title: Joi.string().required(),
    description: Joi.string().empty(""),
    stakingAddress: Joi.string().required(),
    tokenAddress: Joi.string().required(),
    startDate: Joi.number().required(),
    endDate: Joi.number().required(),
    userStakeLimit: Joi.number().required(),
    poolStakeLimit: Joi.number().required(),
    percentage: Joi.number().required(),
    duration: Joi.number().required(),
    abiName: Joi.string().required(),
    tokenSymbol: Joi.string().required()
  })

  validateRequest(req, next, schema)
}

const CreateStaked = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    title,
    description,
    stakingAddress,
    tokenAddress,
    startDate,
    endDate,
    userStakeLimit,
    poolStakeLimit,
    percentage,
    duration,
    abiName,
    tokenSymbol
  } = req.body
  createStakedService({
    title,
    description,
    stakingAddress,
    tokenAddress,
    startDate,
    endDate,
    userStakeLimit,
    poolStakeLimit,
    percentage,
    duration,
    abiName,
    tokenSymbol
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

const UpdateStakedSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    stakedId: Joi.string().required(),
    title: Joi.string().required(),
    description: Joi.string().empty(""),
    stakingAddress: Joi.string().required(),
    tokenAddress: Joi.string().required(),
    startDate: Joi.number().required(),
    endDate: Joi.number().required(),
    userStakeLimit: Joi.number().required(),
    poolStakeLimit: Joi.number().required(),
    percentage: Joi.number().required(),
    duration: Joi.number().required(),
    abiName: Joi.string().required(),
    tokenSymbol: Joi.string().required()
  })

  validateRequest(req, next, schema)
}

const UpdateStaked = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    stakedId,
    title,
    description,
    stakingAddress,
    tokenAddress,
    startDate,
    endDate,
    userStakeLimit,
    poolStakeLimit,
    percentage,
    duration,
    abiName,
    tokenSymbol
  } = req.body
  updateStakedService({
    stakedId,
    title,
    description,
    stakingAddress,
    tokenAddress,
    startDate,
    endDate,
    userStakeLimit,
    poolStakeLimit,
    percentage,
    duration,
    abiName,
    tokenSymbol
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

const UpdateFromContractSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    startAt: Joi.number().required(),
    endAt: Joi.number().required()
  })

  validateRequest(req, next, schema)
}

const UpdateDepositFromContract = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    startAt,
    endAt
  } = req.body
  updateDepositFromContractService({
    startAt,
    endAt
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
  CreateStakedSchema,
  CreateStaked,
  UpdateStakedSchema,
  UpdateStaked,
  UpdateDepositFromContract,
  UpdateFromContractSchema
}