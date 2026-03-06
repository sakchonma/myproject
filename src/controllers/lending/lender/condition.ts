import {
  NextFunction,
  Request,
  Response
} from "express"
import Joi from "joi"
import validateRequest from "../../../middlewares/validateRequest"
import {
  createCondition as createConditionService,
  updateCondition as updateConditionService,
  deleteCondition as deleteConditionService,
  listCondition as listConditionService,
  detailCondition as detailConditionService,
  updatePublishCondition as updatePublishConditionService
} from "../../../services/lending/lender/condition"
import {
  GLOBAL_MESSAGES
} from "../../../consts/globalMessages"
import {
  loggerErrorApi
} from '../../../middlewares/log'

const CreateConditionSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    chain: Joi.string().required(),
    currency: Joi.string().required(),
    minAmount: Joi.number().min(0).required(),
    maxAmount: Joi.number().min(0).required(),
    payment: Joi.object().keys({
      loanTerm: Joi.number().greater(0).required(),
      paymentFrequency: Joi.number().greater(0).required(),
      minApr: Joi.number().greater(0).max(100).required(),
      maxApr: Joi.number().greater(0).max(100).required(),
      loanExtensionTime: Joi.number().default(0).min(0).optional()
    }).required()
  })

  validateRequest(req, next, schema)
}

const CreateCondition = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const userId = user._id
  const {
    chain,
    currency,
    minAmount,
    maxAmount,
    payment
  } = req.body
  createConditionService({
    userId,
    chain,
    currency,
    minAmount,
    maxAmount,
    payment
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

const UpdateConditionSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    condition: Joi.string().required(),
    chain: Joi.string().required(),
    currency: Joi.string().required(),
    minAmount: Joi.number().min(0).required(),
    maxAmount: Joi.number().min(0).required(),
    payment: Joi.object().keys({
      loanTerm: Joi.number().greater(0).required(),
      paymentFrequency: Joi.number().greater(0).required(),
      minApr: Joi.number().greater(0).max(100).required(),
      maxApr: Joi.number().greater(0).max(100).required(),
      loanExtensionTime: Joi.number().default(0).min(0).optional()
    }).required()
  })

  validateRequest(req, next, schema)
}

const UpdateCondition = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const userId = user._id
  const {
    condition,
    chain,
    currency,
    minAmount,
    maxAmount,
    payment
  } = req.body
  updateConditionService({
    userId,
    condition,
    chain,
    currency,
    minAmount,
    maxAmount,
    payment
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

const DeleteCondition = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const userId = user._id
  const condition = req.params.condition
  deleteConditionService({
    userId,
    condition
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

const ListConditionSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    minAmount: Joi.string().empty(""),
    maxAmount: Joi.string().empty(""),
    sort: Joi.string().empty(""),
    page: Joi.number().required(),
    limit: Joi.number().required()
  })

  validateRequest(req, next, schema)
}

const ListCondition = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const userId = user._id
  const {
    minAmount,
    maxAmount,
    sort,
    page,
    limit
  } = req.body
  listConditionService({
    userId,
    minAmount,
    maxAmount,
    sort,
    page,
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

const DetailCondition = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const userId = user._id
  const {
    condition
  } = req.params
  detailConditionService({
    userId,
    condition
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

const UpdatePublishConditionSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    condition: Joi.string().required(),
    active: Joi.boolean().required()
  })

  validateRequest(req, next, schema)
}

const UpdatePublishCondition = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const userId = user._id
  const {
    condition,
    active
  } = req.body
  updatePublishConditionService({
    userId,
    condition,
    active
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
  CreateConditionSchema,
  CreateCondition,
  UpdateConditionSchema,
  UpdateCondition,
  DeleteCondition,
  ListConditionSchema,
  ListCondition,
  DetailCondition,
  UpdatePublishConditionSchema,
  UpdatePublishCondition
}