import {
  NextFunction,
  Request,
  Response
} from "express"
import Joi from "joi"
import validateRequest from "../middlewares/validateRequest"
import {
  addUrlExchange as addUrlExchangeService,
  updateUrlExchange as updateUrlExchangeService,
  testSymbol as testSymbolService,
  listSymbol as listSymbolService,
  getGraph as getGraphService,
  getGraphProduct as getGraphProductService,
  testSavePrice as testSavePriceService
} from "../services/exchange"
import {
  GLOBAL_MESSAGES
} from "../consts/globalMessages"
import {
  loggerErrorApi
} from '../middlewares/log'

const testSymbol = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const query = req.query
  testSymbolService(query).then((result: any) => {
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

const graphSymbol = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const query = req.query
  getGraphService(query).then((result: any) => {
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

const GetGraphProductSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    projectId: Joi.string().required(),
    startAt: Joi.number().required(),
    endAt: Joi.number().required(),
  })

  validateRequest(req, next, schema)
}

const GetGraphProduct = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    projectId,
    startAt,
    endAt,
  } = req.body
  getGraphProductService({
    projectId,
    startAt,
    endAt
  }).then((result: any) => {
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

const CreateExchangeSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    name: Joi.string().required(),
  })

  validateRequest(req, next, schema)
}

const CreateExchange = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    name,
  } = req.body
  addUrlExchangeService({
    name,
    // url,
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

const UpdateExchangeSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    exchangeId: Joi.string().required(),
    name: Joi.string().required(),
  })

  validateRequest(req, next, schema)
}

const UpdateExchange = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    exchangeId,
    name,
    // url,
  } = req.body
  updateUrlExchangeService({
    exchangeId,
    name,
    // url,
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

const ListSymbol = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const query = req.query
  listSymbolService(query).then((result: any) => {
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

const TestSavePrice = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  testSavePriceService().then((result) => {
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
  graphSymbol,
  testSymbol,
  CreateExchangeSchema,
  CreateExchange,
  UpdateExchangeSchema,
  UpdateExchange,
  ListSymbol,
  GetGraphProduct,
  GetGraphProductSchema,
  TestSavePrice
}