import {
  NextFunction,
  Request,
  Response
} from "express"
import Joi from "joi"
import validateRequest from "../../../middlewares/validateRequest"
import {
  createCollateral as createCollateralService,
  updatePublishCollateral as updatePublishCollateralService,
  listCollateral as listCollateralService,
  updateCollateral as updateCollateralService,
  deleteCollateral as deleteCollateralService,
  detailCollateral as detailCollateralService,
  listActiveCollateral as listActiveCollateralService
} from "../../../services/lending/borrower/collateral"
import {
  GLOBAL_MESSAGES
} from "../../../consts/globalMessages"
import {
  loggerErrorApi
} from '../../../middlewares/log'

const CreateCollateralSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    item: Joi.object().keys({
      chain: Joi.string().required(),
      currency: Joi.string().required(),
      itemAddress: Joi.string().required(),
      tokenId: Joi.string().max(200).required(),
      tokenStandard: Joi.string().required(),
      amount: Joi.number().min(0).required(),
      name: Joi.string().max(500).required(),
      description: Joi.string().max(1000).required(),
      urlImage: Joi.string().required(),

    }).required(),
    loanPrincipal: Joi.string().regex(/^\d+(\.\d{1,8})?$/).required().messages({
      "string.pattern.base": "loanPrincipal must be a number format.",
    }),
    note: Joi.string().allow("").max(150).optional(),
    payment: Joi.array().items(
      Joi.object().keys({
        loanTerm: Joi.number().greater(0).required(),
        paymentFrequency: Joi.number().greater(0).required(),
        minApr: Joi.number().greater(0).required(),
        maxApr: Joi.number().greater(0).required()
      })
    ).min(1).max(3).required()
  })

  validateRequest(req, next, schema)
}

const CreateCollateral = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const userId = user._id
  const {
    item,
    loanPrincipal,
    note,
    payment
  } = req.body
  createCollateralService({
    userId,
    item,
    loanPrincipal,
    note,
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

const UpdatePublishCollateralSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    collateral: Joi.string().required(),
    active: Joi.boolean().required()
  })

  validateRequest(req, next, schema)
}

const UpdatePublishCollateral = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const userId = user._id
  const {
    collateral,
    active
  } = req.body
  updatePublishCollateralService({
    userId,
    collateral,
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

const ListCollateralSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    search: Joi.string().empty(""),
    sort: Joi.string().empty(""),
    page: Joi.number().required(),
    limit: Joi.number().required()
  })

  validateRequest(req, next, schema)
}

const ListCollateral = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const userId = user._id
  const {
    search,
    sort,
    page,
    limit
  } = req.body
  listCollateralService({
    userId,
    search,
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

const UpdateCollateralSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    collateral: Joi.string().required(),
    item: Joi.object().keys({
      chain: Joi.string().required(),
      currency: Joi.string().required(),
      itemAddress: Joi.string().required(),
      tokenId: Joi.string().max(200).required(),
      tokenStandard: Joi.string().required(),
      amount: Joi.number().min(0).required(),
      name: Joi.string().max(500).required(),
      description: Joi.string().max(1000).required(),
      urlImage: Joi.string().required(),

    }).required(),
    loanPrincipal: Joi.string().regex(/^\d+(\.\d{1,8})?$/).required().messages({
      "string.pattern.base": "loanPrincipal must be a number format.",
    }),
    note: Joi.string().allow("").max(150).optional(),
    payment: Joi.array().items(
      Joi.object().keys({
        loanTerm: Joi.number().greater(0).required(),
        paymentFrequency: Joi.number().greater(0).required(),
        minApr: Joi.number().greater(0).required(),
        maxApr: Joi.number().greater(0).required()
      })
    ).min(1).max(3).required()
  })

  validateRequest(req, next, schema)
}

const UpdateCollateral = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const userId = user._id
  const {
    collateral,
    item,
    loanPrincipal,
    note,
    payment
  } = req.body
  updateCollateralService({
    userId,
    collateral,
    item,
    loanPrincipal,
    note,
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

const DeleteCollateral = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const userId = user._id
  const {
    collateral
  } = req.params
  deleteCollateralService({
    userId,
    collateral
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

const DetailCollateral = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const userId = user._id
  const {
    collateral
  } = req.params
  detailCollateralService({
    userId,
    collateral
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
const ListActiveCollateralSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    search: Joi.string().empty(""),
    currency: Joi.string().empty(""),
    sort: Joi.string().empty(""),
    page: Joi.number().required(),
    limit: Joi.number().required()
  })

  validateRequest(req, next, schema)
}

const ListActiveCollateral = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const userId = user._id
  const {
    search,
    currency,
    sort,
    page,
    limit
  } = req.body
  listActiveCollateralService({
    userId,
    currency,
    search,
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

export {
  CreateCollateralSchema,
  CreateCollateral,
  UpdatePublishCollateralSchema,
  UpdatePublishCollateral,
  ListCollateralSchema,
  ListCollateral,
  UpdateCollateralSchema,
  UpdateCollateral,
  DeleteCollateral,
  DetailCollateral,
  ListActiveCollateralSchema,
  ListActiveCollateral
}