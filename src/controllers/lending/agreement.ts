import {
  NextFunction,
  Request,
  Response
} from "express"
import Joi from "joi"
import validateRequest from "../../middlewares/validateRequest"
import {
  createAgreement as createAgreementService,
  acceptAgreement as acceptAgreementService,
  cancelAgreement as cancelAgreementService,
  rejectAgreement as rejectAgreementService,
  listAgreement as listAgreementService,
  listCollateral as listCollateralService,
  detailAgreementConsideration as detailAgreementConsiderationService,
  detailCollateral as detailCollateralService,
  listCondition as listConditionService
} from "../../services/lending/agreement"
import {
  GLOBAL_MESSAGES
} from "../../consts/globalMessages"
import {
  loggerErrorApi
} from '../../middlewares/log'

const CreateAgreementSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    negotiation: Joi.string().required(),
    txHash: Joi.string().required(),
    fees: Joi.number().required()
  })

  validateRequest(req, next, schema)
}

const CreateAgreement = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const userId = user._id
  const {
    negotiation,
    txHash,
    fees
  } = req.body
  createAgreementService({
    userId,
    negotiation,
    txHash,
    fees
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
const AcceptAgreementSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    agreement: Joi.string().required(),
    txHash: Joi.string().required()
  })

  validateRequest(req, next, schema)
}

const AcceptAgreement = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const userId = user._id
  const {
    agreement,
    txHash
  } = req.body
  acceptAgreementService({
    userId,
    agreement,
    txHash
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
const CancelAgreementSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    agreement: Joi.string().required(),
    txHash: Joi.string().required()
  })

  validateRequest(req, next, schema)
}

const CancelAgreement = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const userId = user._id
  const {
    agreement,
    txHash
  } = req.body
  cancelAgreementService({
    userId,
    agreement,
    txHash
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

const ListAgreementSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    search: Joi.string().empty(""),
    isLoan: Joi.boolean().empty(""),
    sort: Joi.string().empty(""),
    page: Joi.number().required(),
    limit: Joi.number().required()
  })

  validateRequest(req, next, schema)
}

const ListAgreement = async (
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
    isLoan,
    limit
  } = req.body
  listAgreementService({
    userId,
    search,
    sort,
    isLoan,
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

const DetailAgreemnetConsideration = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const userId = user._id
  const {
    agreement,
  } = req.params
  detailAgreementConsiderationService({
    userId,
    agreement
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
    search,
    sort,
    page,
    limit
  } = req.body
  listCollateralService({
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
const DetailCollateral = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {

  const {
    collateral,
  } = req.params
  detailCollateralService({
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

const ListConditionSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    minLoanAmount: Joi.string().empty(""),
    maxLoanAmount: Joi.string().empty(""),
    currency: Joi.string().empty(""),
    chain: Joi.string().empty(""),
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
    minLoanAmount,
    maxLoanAmount,
    currency,
    chain,
    sort,
    page,
    limit
  } = req.body
  listConditionService({
    minLoanAmount,
    maxLoanAmount,
    currency,
    chain,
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
const RejectAgreementSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    agreement: Joi.string().required()
  })

  validateRequest(req, next, schema)
}

const RejectAgreement = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const userId = user._id
  const {
    agreement
  } = req.body
  rejectAgreementService({
    userId,
    agreement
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
  CreateAgreementSchema,
  CreateAgreement,
  AcceptAgreementSchema,
  AcceptAgreement,
  CancelAgreementSchema,
  CancelAgreement,
  ListAgreementSchema,
  ListAgreement,
  DetailAgreemnetConsideration,
  ListCollateralSchema,
  ListCollateral,
  DetailCollateral,
  ListConditionSchema,
  ListCondition,
  RejectAgreementSchema,
  RejectAgreement
}