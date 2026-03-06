import {
  NextFunction,
  Request,
  Response
} from "express"
import Joi from "joi"
import validateRequest from "../../middlewares/validateRequest"
import {
  updateCreationFees as updateCreationFeesService,
  updateItemFees as updateItemFeesService,
  updatePriceFeesPercentage as updatePriceFeesPercentageService,
  withdrawFee as withdrawFeeService,
  getGachaponFees as getGachaponFeesService,
  createPriceFeesPercentage as createPriceFeesPercentageService,
  listGachaponFees as listGachaponFeesService,
  updateActivePriceFeesPercentage as updateActivePriceFeesPercentageService
} from "../../services/admin/gacha"
import {
  GLOBAL_MESSAGES
} from "../../consts/globalMessages"
import {
  loggerErrorApi
} from '../../middlewares/log'

const UpdateCreationFeesSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    fee: Joi.number().required()
  })

  validateRequest(req, next, schema)
}

const UpdateCreationFees = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    fee,
  } = req.body

  const {
    user
  }: any = req
  updateCreationFeesService({
    fee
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

const UpdateItemFeesSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    fee: Joi.number().required()
  })

  validateRequest(req, next, schema)
}

const UpdateItemFees = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    fee,
  } = req.body

  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  updateItemFeesService({
    fee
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

const WithdrawFee = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  withdrawFeeService().then((result) => {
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


const GetGachaponFees = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  getGachaponFeesService().then((result) => {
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

const CreatePriceFeesPercentageSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    fee: Joi.number().min(0).required(),
    minPrice: Joi.string().regex(/^\d+(\.\d{1,8})?$/).required(),
    token: Joi.string().required()
  })

  validateRequest(req, next, schema)
}
const CreatePriceFeesPercentage = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    fee,
    minPrice,
    token
  } = req.body
  const {
    user
  }: any = req
  const userId = user._id
  createPriceFeesPercentageService({
    fee,
    userId,
    minPrice,
    token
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


const UpdatePriceFeesPercentageSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    id: Joi.string().required(),
    fee: Joi.number().min(0).required(),
    minPrice: Joi.string().regex(/^\d+(\.\d{1,8})?$/).required(),
    token: Joi.string().required()
  })

  validateRequest(req, next, schema)
}
const UpdatePriceFeesPercentage = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    id,
    fee,
    minPrice,
    token
  } = req.body
  const {
    user
  }: any = req
  const userId = user._id
  updatePriceFeesPercentageService({
    id,
    fee,
    userId,
    minPrice,
    token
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

const ListGachaponFeesSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    page: Joi.number().required(),
    limit: Joi.number().required(),
    token: Joi.string().empty("")
  })

  validateRequest(req, next, schema)
}
const ListGachaponFees = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    page,
    limit,
    token,
  } = req.body
  listGachaponFeesService({
    page,
    limit,
    token,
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

const UpdateActivePriceFeesPercentageSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    id: Joi.string().required(),
    active: Joi.boolean().required(),
  })

  validateRequest(req, next, schema)
}
const UpdateActivePriceFeesPercentage = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    id,
    active
  } = req.body
  const {
    user
  }: any = req
  const userId = user._id
  updateActivePriceFeesPercentageService({
    id,
    active,
    userId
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
  UpdateCreationFeesSchema,
  UpdateCreationFees,
  UpdateItemFeesSchema,
  UpdateItemFees,
  UpdatePriceFeesPercentageSchema,
  UpdatePriceFeesPercentage,
  WithdrawFee,
  GetGachaponFees,
  CreatePriceFeesPercentageSchema,
  CreatePriceFeesPercentage,
  UpdateActivePriceFeesPercentage,
  UpdateActivePriceFeesPercentageSchema,
  ListGachaponFeesSchema,
  ListGachaponFees
}