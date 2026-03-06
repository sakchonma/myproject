import {
  NextFunction,
  Request,
  Response
} from "express"
import Joi from "joi"
import validateRequest from "../../../middlewares/validateRequest"
import {
  addHighlight as addHighlightService,
  removeHighlight as removeHighlightService,
  swapHighlight as swapHighlightService,
  listHighlight as listHighlightService,
} from "../../../services/admin/project/projectHighlight"
import {
  GLOBAL_MESSAGES
} from "../../../consts/globalMessages"
import {
  loggerErrorApi
} from '../../../middlewares/log'

const AddHighlightSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    projectId: Joi.string().required(),
  })

  validateRequest(req, next, schema)
}

const AddHighlight = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    projectId,
  } = req.body
  addHighlightService({
    projectId,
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

const RemoveHighlightSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    projectId: Joi.string().required(),
  })

  validateRequest(req, next, schema)
}

const RemoveHighlight = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    projectId,
  } = req.body
  removeHighlightService({
    projectId,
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

const SwapHighlightSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    arrayHighlight: Joi.array().required(),
  })

  validateRequest(req, next, schema)
}

const SwapHighlight = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    arrayHighlight,
  } = req.body
  swapHighlightService(
    arrayHighlight,
  ).then((result) => {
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

const ListHighlightSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    page: Joi.number().required(),
    limit: Joi.number().required(),
    sort: Joi.string().required(),
  })

  validateRequest(req, next, schema)
}

const ListHighlight = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    page,
    limit,
    sort,
  } = req.body
  listHighlightService({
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

export {
  AddHighlightSchema,
  AddHighlight,
  RemoveHighlightSchema,
  RemoveHighlight,
  SwapHighlightSchema,
  SwapHighlight,
  ListHighlightSchema,
  ListHighlight,
}