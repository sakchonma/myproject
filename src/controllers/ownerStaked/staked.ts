
import {
  NextFunction,
  Request,
  Response
} from "express"
import Joi from "joi"
import validateRequest from "../../middlewares/validateRequest"
import {
  listStaked as listStakedService,
  detailStaked as detailStakedService,
  listAllStaked as listAllStakedService,
  listMyStaking as listMyStakingService,
  depositStaking as depositStakedService,
  detailMyStaked as detailMyStakedService,
  withdrawMystaked as withdrawMystakedService,
  listStakedByProject as listStakedByProjectService
} from "../../services/ownerStaked/staked"
import {
  GLOBAL_MESSAGES
} from "../../consts/globalMessages"
import {
  loggerErrorApi
} from '../../middlewares/log'

const ListStakedSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    projectId: Joi.string().required(),
    title: Joi.string().empty(""),
    page: Joi.number().required(),
    limit: Joi.number().required(),
    sort: Joi.string().empty(""),
  })

  validateRequest(req, next, schema)
}

const ListStaked = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    projectId,
    title,
    page,
    limit,
    sort
  } = req.body
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  listStakedService({
    address,
    projectId,
    title,
    page,
    limit,
    sort,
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

const ListAllStakedSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    title: Joi.string().empty(""),
    page: Joi.number().required(),
    limit: Joi.number().required(),
    tags: Joi.string().empty(""),
    sort: Joi.string().empty(""),
  })

  validateRequest(req, next, schema)
}

const ListAllStaked = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    title,
    page,
    tags,
    limit,
    sort
  } = req.body

  listAllStakedService({
    title,
    tags,
    page,
    limit,
    sort,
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

const ListMyStakingSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    page: Joi.number().required(),
    limit: Joi.number().required(),
    sort: Joi.string().empty(""),
  })

  validateRequest(req, next, schema)
}

const ListMyStaking = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    page,
    limit,
    sort
  } = req.body
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  listMyStakingService({
    address,
    page,
    limit,
    sort,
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

const DepositStakedSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    stakingId: Joi.string().required(),
    amount: Joi.number().required()
  })

  validateRequest(req, next, schema)
}

const DepositStaked = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    stakingId,
    amount
  } = req.body
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  depositStakedService({
    address,
    stakingId,
    amount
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

const DetailMyStakedSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    stakingId: Joi.string().required(),
  })

  validateRequest(req, next, schema)
}

const DetailMyStaked = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    stakingId,
  } = req.body
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  detailMyStakedService({ stakingId, address }).then((result) => {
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

const WithdrawMyStakedSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    stakingId: Joi.string().required(),
  })

  validateRequest(req, next, schema)
}

const WithdrawMyStaked = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    stakingId,
  } = req.body
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  withdrawMystakedService({ stakingId, address }).then((result) => {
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


const ListStakedByProjectSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    page: Joi.number().required(),
    limit: Joi.number().required(),
    sort: Joi.string().empty(""),
    projectId: Joi.string().required(),
  })

  validateRequest(req, next, schema)
}

const ListStakedByProject = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    limit,
    page,
    sort,
    projectId
  } = req.body
  listStakedByProjectService({
    limit,
    page,
    sort,
    projectId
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
  ListStakedSchema,
  ListStaked,
  DetailStakedSchema,
  DetailStaked,
  ListAllStakedSchema,
  ListAllStaked,
  ListMyStakingSchema,
  ListMyStaking,
  DepositStakedSchema,
  DepositStaked,
  DetailMyStakedSchema,
  DetailMyStaked,
  WithdrawMyStakedSchema,
  WithdrawMyStaked,
  ListStakedByProjectSchema,
  ListStakedByProject
}