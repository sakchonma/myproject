import {
  NextFunction,
  Request,
  Response
} from "express"
import Joi from "joi"
import validateRequest from "../../middlewares/validateRequest"
import {
  detailIco as detailIcoService,
  listIco as listIcoService,
  saveIcoTransaction as saveIcoTransactionService,
  myListIco as myListIcoService,
  myDetailIco as myDetailIcoService,
  listEndPaidIco as listEndPaidIcoService,
  getSumEndPaidIco as getSumEndPaidIcoService,
  refundIco as refundIcoService
} from "../../services/ico/ico"
import {
  GLOBAL_MESSAGES
} from "../../consts/globalMessages"
import {
  loggerErrorApi
} from '../../middlewares/log'

const DetailIcoSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    icoId: Joi.string().empty(""),
    nameTokenIco: Joi.string().empty(""),
  })

  validateRequest(req, next, schema)
}

const DetailIco = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    icoId,
    nameTokenIco,
  } = req.body
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  const ipAddress = req.ip
  detailIcoService({
    icoId,
    nameTokenIco,
    address,
    ipAddress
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

const ListIcoSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    tags: Joi.string().empty(""),
    page: Joi.number().required(),
    sort: Joi.string().required(),
    limit: Joi.number().required(),
    type: Joi.string().empty(""),
    search: Joi.string().empty(""),
    sortAsc: Joi.boolean().empty(""),
    onChain: Joi.string().empty(""),
  })

  validateRequest(req, next, schema)
}

const ListIco = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    tags,
    page,
    limit,
    sort,
    type,
    search,
    sortAsc,
    onChain
  } = req.body
  const {
    user
  }: any = req
  listIcoService({
    tags,
    page,
    limit,
    sort,
    type,
    search,
    sortAsc,
    onChain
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

const IcoTransactionSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    ico: Joi.string().required(),
    amount: Joi.string().required(),
  })

  validateRequest(req, next, schema)
}

const IcoTransaction = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    ico,
    amount
  } = req.body
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  saveIcoTransactionService({
    ico,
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

const GetMyListIcoSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    page: Joi.number().required(),
    limit: Joi.number().required(),
    sort: Joi.string().required(),
    sortAsc: Joi.boolean().empty(""),
  })

  validateRequest(req, next, schema)
}

const GetMyListIco = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    page,
    limit,
    sort,
    sortAsc,
  } = req.body
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  myListIcoService({
    page,
    limit,
    sort,
    sortAsc,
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

const GetMyDetailIco = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const ico = req.params.ico
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  myDetailIcoService({
    ico,
    address,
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

const ListEndPaidIcoSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    tags: Joi.string().empty(""),
    page: Joi.number().required(),
    sort: Joi.string().required(),
    limit: Joi.number().required(),
    type: Joi.string().empty(""),
    search: Joi.string().empty(""),
    sortAsc: Joi.boolean().empty(""),
    onChain: Joi.string().empty(""),
  })

  validateRequest(req, next, schema)
}

const ListEndPaidIco = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    tags,
    page,
    limit,
    sort,
    type,
    search,
    sortAsc,
    onChain
  } = req.body
  listEndPaidIcoService({
    tags,
    page,
    limit,
    sort,
    type,
    search,
    sortAsc,
    onChain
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

const GetSumEndPaidIco = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  getSumEndPaidIcoService().then((result) => {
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

const RefundIcoSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    icoId: Joi.string().required()
  })

  validateRequest(req, next, schema)
}

const RefundIco = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    icoId
  } = req.body
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  refundIcoService({
    icoId,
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
  DetailIcoSchema,
  DetailIco,
  ListIcoSchema,
  ListIco,
  IcoTransactionSchema,
  IcoTransaction,
  GetMyListIcoSchema,
  GetMyListIco,
  GetMyDetailIco,
  ListEndPaidIcoSchema,
  ListEndPaidIco,
  GetSumEndPaidIco,
  RefundIcoSchema,
  RefundIco
}