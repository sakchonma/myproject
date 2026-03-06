import {
  NextFunction,
  Request,
  Response
} from "express"
import Joi from "joi"
import validateRequest from "../../middlewares/validateRequest"
import {
  authenticate as authenticateService,
  refreshToken as refreshTokenService,
  listProfileUserAdmin as listProfileUserAdminService,
  logout as logoutService,
} from "../../services/admin/profile"
import {
  setTokenCookieAdmin
} from "../../helpers/jwt"
import {
  GLOBAL_MESSAGES
} from "../../consts/globalMessages"
import {
  loggerErrorApi
} from '../../middlewares/log'

const AuthSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    password: Joi.string().required(),
    address: Joi.string().required(),
  })

  validateRequest(req, next, schema)
}

const ProfileListSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    active: Joi.boolean(),
    isVerify: Joi.boolean(),
    level: Joi.number(),
    role: Joi.string().empty(""),
    page: Joi.number().required(),
    sort: Joi.string().required(),
    limit: Joi.number().required(),
  })
  validateRequest(req, next, schema)
}

const Auth = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    password,
    address,
  } = req.body
  const ipAddress = req.ip
  const userAgent = req.headers['user-agent']
  authenticateService({
    password,
    address,
    ipAddress,
    userAgent
  }).then(({ refreshToken, ...result }) => {
    if (result) {
      setTokenCookieAdmin(res, refreshToken)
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

const RefreshToken = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const token = req.cookies.refreshTokenAdmin;
  const ipAddress = req.ip
  refreshTokenService({
    token,
    ipAddress,
  }).then(({ refreshToken, ...result }) => {
    if (result) {
      setTokenCookieAdmin(res, refreshToken)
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

const ProfileList = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  listProfileUserAdminService({ ...req.body })
    .then((result) => {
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

const Logout = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const token = req.cookies.refreshTokenAdmin;
  const ipAddress = req.ip
  logoutService({
    token,
    ipAddress,
  }).then(({ refreshToken, ...result }) => {
    if (result) {
      setTokenCookieAdmin(res, refreshToken)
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
  AuthSchema,
  ProfileListSchema,
  Auth,
  RefreshToken,
  ProfileList,
  Logout
}