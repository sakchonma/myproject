import {
  NextFunction,
  Request,
  Response
} from "express"
import Joi from "joi"
import validateRequest from "../../middlewares/validateRequest"
import {
  GLOBAL_MESSAGES
} from "../../consts/globalMessages"
import {
  loggerErrorApi
} from '../../middlewares/log'
import {
  createInvestorEvent as createInvestorEventService,
  updateInvestorEvent as updateInvestorEventService,
  detailInvestorEvent as detailInvestorEventService,
  listInvestorEvent as listInvestorEventService
} from "../../services/investor/investorEvent"


const CreateInvestorEventSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    project: Joi.string().required(),
    description: Joi.string().max(1000).required(),
    provider: Joi.string().required(),
    link: Joi.string().required(),
  })

  validateRequest(req, next, schema)
}

const CreateInvestorEvent = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    project,
    description,
    provider,
    link
  } = req.body
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  createInvestorEventService({
    address,
    project,
    description,
    provider,
    link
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

const UpdateInvestorEventSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    investorEvent: Joi.string().required(),
    project: Joi.string().required(),
    eventType: Joi.string().empty(""),
    link: Joi.string().empty(""),
    description: Joi.string().empty(""),
    provider: Joi.string().required(),
    active: Joi.boolean(),
  })

  validateRequest(req, next, schema)
}

const UpdateInvestorEvent = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    investorEvent,
    project,
    eventType,
    link,
    description,
    provider,
    active,
  } = req.body
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  updateInvestorEventService({
    address,
    investorEvent,
    project,
    eventType,
    link,
    description,
    provider,
    active,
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

const ListInvestorEventSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    projectId: Joi.string().empty(""),
    eventType: Joi.string().empty(""),
    sort: Joi.string().empty(""),
    page: Joi.number().required(),
    limit: Joi.number().required(),
  })

  validateRequest(req, next, schema)
}

const ListInvestorEvent = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    projectId,
    eventType,
    sort,
    page,
    limit
  } = req.body

  listInvestorEventService({
    projectId,
    eventType,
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

const DetailInvestorEventSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    event: Joi.string().required()
  })

  validateRequest(req, next, schema)
}

const DetailInvestorEvent = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    event
  } = req.body
  detailInvestorEventService({
    event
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
  CreateInvestorEventSchema,
  CreateInvestorEvent,
  UpdateInvestorEventSchema,
  UpdateInvestorEvent,
  ListInvestorEventSchema,
  ListInvestorEvent,
  DetailInvestorEventSchema,
  DetailInvestorEvent,
}