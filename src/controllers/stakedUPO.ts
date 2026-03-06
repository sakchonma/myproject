import {
  NextFunction,
  Request,
  Response
} from "express"
import Joi from "joi"
import validateRequest from "../middlewares/validateRequest"
import {
  detailMyStakedUPO as detailMyStakedUPOService,
  listStaked as listStakedService,
  depositStaked as depositStakedService,
  listMyStaked as listMyStakedService,
  withdrawMystakedUPO as withdrawMystakedUPOService,
  getCountMystaked as getCountMystakedService,
} from "../services/stakedUPO"
import {
  GLOBAL_MESSAGES
} from "../consts/globalMessages"
import {
  loggerErrorApi
} from '../middlewares/log'

const ListStakedSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    page: Joi.number().required(),
    limit: Joi.number().required(),
    sort: Joi.string().empty(""),
    sortAsc: Joi.boolean().empty(""),
  })

  validateRequest(req, next, schema)
}

const ListStaked = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    limit,
    page,
    sort,
    sortAsc
  } = req.body
  listStakedService({
    page,
    limit,
    sort,
    sortAsc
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
    stakedId: Joi.string().required(),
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
    stakedId,
    amount,
  } = req.body
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  depositStakedService({
    stakedId,
    amount,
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

const DetailMyStakedUPOSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    stakingUPOId: Joi.string().required(),
  })

  validateRequest(req, next, schema)
}

const DetailMyStakedUPO = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    stakingUPOId
  } = req.body
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  detailMyStakedUPOService({
    stakingUPOId,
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

const ListMyStakedSchema = (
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

const ListMyStaked = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    limit,
    page,
  } = req.body
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  listMyStakedService({
    page,
    limit,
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

const WithdrawMystakedUPOSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    stakingUPOId: Joi.string().required(),
  })

  validateRequest(req, next, schema)
}

const WithdrawMystakedUPO = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    stakingUPOId
  } = req.body
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  withdrawMystakedUPOService({
    stakingUPOId,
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

const GetCountMystaked = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const userId = user._id ? user._id : null
  getCountMystakedService({
    userId,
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
  DepositStakedSchema,
  DepositStaked,
  DetailMyStakedUPOSchema,
  DetailMyStakedUPO,
  ListMyStakedSchema,
  ListMyStaked,
  WithdrawMystakedUPOSchema,
  WithdrawMystakedUPO,
  GetCountMystaked
}