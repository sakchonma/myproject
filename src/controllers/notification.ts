import {
  NextFunction,
  Request,
  Response
} from "express"
import Joi from "joi"
import validateRequest from "../middlewares/validateRequest"
import {
  listNotification as listNotificationService,
  updateNotification as updateNotificationService,
  listPreviousNotification as listPreviousNotificationService,
  listTodayNotification as listTodayNotificationService,
} from "../services/notification"
import {
  GLOBAL_MESSAGES
} from "../consts/globalMessages"
import {
  loggerErrorApi
} from '../middlewares/log'

const ListNotificationSchema = (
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

const ListNotification = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    limit,
    page
  } = req.body
  const {
    user
  }: any = req
  const userId = user._id
  listNotificationService({
    page,
    limit,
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

const UpdateNotificationSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    notificationId: Joi.string().required(),
    isRead: Joi.boolean().required(),
  })

  validateRequest(req, next, schema)
}

const UpdateNotification = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    notificationId,
    isRead
  } = req.body
  const {
    user
  }: any = req
  const userId = user._id
  updateNotificationService({
    notificationId,
    isRead,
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

const ListPreviousNotificationSchema = (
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

const ListPreviousNotification = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    limit,
    page
  } = req.body
  const {
    user
  }: any = req
  const userId = user._id
  listPreviousNotificationService({
    page,
    limit,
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

const ListTodayNotification = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const userId = user._id
  listTodayNotificationService({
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
  ListNotification,
  ListNotificationSchema,
  UpdateNotification,
  UpdateNotificationSchema,
  ListPreviousNotification,
  ListPreviousNotificationSchema,
  ListTodayNotification
}