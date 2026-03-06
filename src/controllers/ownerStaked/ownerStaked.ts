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
  listStaked as listStakedService,
  detailStaked as detailStakedService,
  setPoolRewardStaked as setPoolRewardStakedService,
  setWithdrawStaked as setWithdrawStakedService,
  getFees as getFeesService
} from "../../services/ownerStaked/ownerStaked"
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
    projectId: Joi.string().required(),
    title: Joi.string().required(),
    description: Joi.string().empty(""),
    startDate: Joi.number().required(),
    endDate: Joi.number().required(),
    userStakeLimit: Joi.number().required(),
    poolStakeLimit: Joi.number().required(),
    percentage: Joi.number().required()
  })

  validateRequest(req, next, schema)
}

const CreateStaked = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    projectId,
    title,
    description,
    startDate,
    endDate,
    userStakeLimit,
    poolStakeLimit,
    percentage
  } = req.body
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  createStakedService({
    projectId,
    address,
    title,
    description,
    startDate,
    endDate,
    userStakeLimit,
    poolStakeLimit,
    percentage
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
    stakingId: Joi.string().required(),
    title: Joi.string().required(),
    description: Joi.string().empty(""),
  })

  validateRequest(req, next, schema)
}

const UpdateStaked = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    stakingId,
    title,
    description,
  } = req.body
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  updateStakedService({
    stakingId,
    address,
    title,
    description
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

const ListStakedSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    projectTempId: Joi.string().required(),
    title: Joi.string().empty(""),
    page: Joi.number().required(),
    limit: Joi.number().required(),
    sort: Joi.string().empty(""),
    tags: Joi.string().empty(""),
  })

  validateRequest(req, next, schema)
}

const ListStaked = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    projectTempId,
    title,
    page,
    limit,
    sort,
    tags
  } = req.body
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  listStakedService({
    projectTempId,
    address,
    title,
    page,
    limit,
    sort,
    tags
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

const DetailStakedSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    stakingId: Joi.string().required(),
  })

  validateRequest(req, next, schema)
}

const DetailStaked = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    stakingId,
  } = req.body
  detailStakedService({
    stakingId,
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

const SetPoolRewardSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    stakingId: Joi.string().required(),
    isAddPoolReward: Joi.boolean().required(),
  })

  validateRequest(req, next, schema)
}

const SetPoolReward = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    stakingId,
    isAddPoolReward,
  } = req.body
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  setPoolRewardStakedService({
    stakingId,
    address,
    isAddPoolReward,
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

const SetWithdrawSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    stakingId: Joi.string().required(),
    isWithdraw: Joi.boolean().required(),
  })

  validateRequest(req, next, schema)
}

const SetWithdraw = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    stakingId,
    isWithdraw,
  } = req.body
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  setWithdrawStakedService({
    stakingId,
    address,
    isWithdraw,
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

const GetFees = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  getFeesService().then((result) => {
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
  ListStakedSchema,
  ListStaked,
  DetailStakedSchema,
  DetailStaked,
  SetPoolRewardSchema,
  SetPoolReward,
  SetWithdrawSchema,
  SetWithdraw,
  GetFees
}