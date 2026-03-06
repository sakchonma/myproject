import {
  NextFunction,
  Request,
  Response
} from "express"
import Joi from "joi"
import validateRequest from "../middlewares/validateRequest"
import {
  createProfile as createProfileService,
  authenticate as authenticateService,
  sendEmailVerifileCode as sendEmailVerifileCodeService,
  refreshToken as refreshTokenService,
  detailProfile as detailProfileService,
  verifyJudges as verifyJudgesService,
  deleteProfile as deleteProfileService,
  test as testService,
  sendEmailVerifileCodeJudges as sendEmailVerifileCodeJudgesService,
  updateJudgesProfile as updateJudgesProfileService,
  addUserContract as addUserContractService,
  revokeToken as revokeTokenService,
  filterAddressByEmail as filterAddressByEmailService,
  logout as logoutService,
  updateProfile as updateProfileService,
  getAvatarList as getAvatarListServices,
} from "../services/profile"
import {
  setTokenCookie
} from "../helpers/jwt"
import {
  GLOBAL_MESSAGES
} from "../consts/globalMessages"
import {
  loggerErrorApi
} from '../middlewares/log'

const CreateProfileSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    signature: Joi.string().required(),
    address: Joi.string().required(),
    name: Joi.string().required(),
    image: Joi.string().allow(""),
    email: Joi.string().email().required(),
    role: Joi.string().empty(''),
    idVerify: Joi.string().required(),
    verifyCode: Joi.string().required(),
  })

  validateRequest(req, next, schema)
}

const CreateProfile = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    signature,
    address,
    name,
    image,
    email,
    role,
    idVerify,
    verifyCode,
  } = req.body
  const ipAddress = req.ip
  createProfileService({
    signature,
    address,
    name,
    image,
    email,
    ipAddress,
    role,
    idVerify,
    verifyCode,
  }).then(({ refreshToken, ...result }) => {
    if (result) {
      setTokenCookie(res, refreshToken)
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

const VerifyJudgesSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    address: Joi.string().required(),
    firstName: Joi.string().required(),
    lastName: Joi.string().required(),
    citizenPhoto: Joi.string().required(),
    phone: Joi.string().required(),
    verifyCodeJudgesId: Joi.string().required(),
    linkIn: Joi.string().required(),
    imageLinkin: Joi.string().required(),
  })

  validateRequest(req, next, schema)
}

const VerifyJudges = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  const {
    firstName,
    lastName,
    citizenPhoto,
    phone,
    verifyCodeJudgesId,
    linkIn,
    imageLinkin,
  } = req.body
  verifyJudgesService({
    address,
    firstName,
    lastName,
    citizenPhoto,
    phone,
    verifyCodeJudgesId,
    linkIn,
    imageLinkin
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

const AuthSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    signature: Joi.string().required(),
    address: Joi.string().required(),
  })

  validateRequest(req, next, schema)
}

const Auth = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    signature,
    address,
  } = req.body
  const ipAddress = req.ip
  authenticateService({
    signature,
    address,
    ipAddress,
  }).then(({ refreshToken, ...result }) => {
    if (result) {
      setTokenCookie(res, refreshToken)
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

const SendCodeEmailSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    address: Joi.string().required(),
    email: Joi.string().email().required(),
  })

  validateRequest(req, next, schema)
}

const SendCodeEmail = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    email,
    address,
  } = req.body
  sendEmailVerifileCodeService({
    address,
    email,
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

const SendCodeEmailJudges = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  const {
    email,
  } = req.body
  sendEmailVerifileCodeJudgesService({
    address,
    email,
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

const RefreshToken = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const token = req.cookies.refreshToken;
  const ipAddress = req.ip
  refreshTokenService({
    token,
    ipAddress,
  }).then(({ refreshToken, ...result }) => {
    if (result) {
      setTokenCookie(res, refreshToken)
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

const DetailProfile = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  // const address = req.params.address
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  detailProfileService({
    address: address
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

const DeleteProfileSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    address: Joi.string().required(),
  })

  validateRequest(req, next, schema)
}

const DeleteProfile = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    address,
  } = req.body
  deleteProfileService({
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

const tests = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {

  testService().then((result: any) => {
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
      return res.status(200)
        .json({
          status: false,
          message: error
        })
    })
}

const UpdateProfileJudgesSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    judgesId: Joi.string().required(),
    firstName: Joi.string().required(),
    lastName: Joi.string().required(),
    citizenPhoto: Joi.string().required(),
    verifyJudgesPhoto: Joi.string().required(),
    phone: Joi.string().required(),
    linkIn: Joi.string().required(),
    imageLinkin: Joi.string().required(),
  })

  validateRequest(req, next, schema)
}

const UpdateProfileJudges = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  const {
    judgesId,
    firstName,
    lastName,
    phone,
    citizenPhoto,
    verifyJudgesPhoto,
    linkIn,
    imageLinkin
  } = req.body
  updateJudgesProfileService({
    address,
    judgesId,
    firstName,
    lastName,
    phone,
    citizenPhoto,
    verifyJudgesPhoto,
    linkIn,
    imageLinkin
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

const AddUserContract = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {

  addUserContractService().then((result: any) => {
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
      return res.status(200)
        .json({
          status: false,
          message: error
        })
    })
}

const RevokeTokenSchema = (req, res, next) => {
  const schema = Joi.object({
    token: Joi.string().empty(""),
  })
  validateRequest(req, next, schema)
}

const RevokeToken = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {

  const token = req.body?.token || req.cookies.refreshToken;
  const ipAddress = req.ip;
  const reqUser: any = req
  if (!token) return res.status(400).json({ message: "Token is required" });

  if (!reqUser.user.ownsToken(token)) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  if (token) {
    revokeTokenService({ token, ipAddress })
      .then(() => {
        res.json({ message: "Token revoked" });
      })
      .catch(next);
  } else {
    res.status(400).json({ message: "Please try again later" });
  }
}

const FilterAddressByEmailSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    email: Joi.string()
      .min(2)
      .required(),
  })

  validateRequest(req, next, schema)
}

const FilterAddressByEmail = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    email,
  } = req.body
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  const userId = user._id ? user._id : ""
  filterAddressByEmailService({
    email,
    address,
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

const Logout = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const token = req.cookies.refreshToken;
  const ipAddress = req.ip
  logoutService({
    token,
    ipAddress,
  }).then(({ refreshToken, ...result }) => {
    if (result) {
      setTokenCookie(res, refreshToken)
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

const UpdateProfileSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    name: Joi.string().required(),
    image: Joi.string().required(),
    role: Joi.string().required(),
  })

  validateRequest(req, next, schema)
}

const UpdateProfile = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const userId = user._id ? user._id : ""
  const {
    name,
    image,
    role,
  } = req.body
  updateProfileService({
    userId,
    name,
    image,
    role,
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

const AvatarList = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {

  getAvatarListServices().then((result: any) => {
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
      return res.status(200)
        .json({
          status: false,
          message: error
        })
    })
}

export {
  CreateProfileSchema,
  CreateProfile,
  VerifyJudgesSchema,
  VerifyJudges,
  AuthSchema,
  Auth,
  SendCodeEmailSchema,
  SendCodeEmail,
  RefreshToken,
  DetailProfile,
  DeleteProfile,
  DeleteProfileSchema,
  SendCodeEmailJudges,
  UpdateProfileJudges,
  UpdateProfileJudgesSchema,
  tests,
  AddUserContract,
  RevokeTokenSchema,
  RevokeToken,
  FilterAddressByEmailSchema,
  FilterAddressByEmail,
  Logout,
  UpdateProfileSchema,
  UpdateProfile,
  AvatarList
}