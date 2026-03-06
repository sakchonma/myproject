import {
  NextFunction,
  Request,
  Response
} from "express"
import Joi from "joi"
import validateRequest from "../../middlewares/validateRequest"
import {
  inviteInvestor as inviteInvestorService,
  listInvestor as listInvestorService,
  detailInvestor as detailInvestorService,
  listInvestorEventByOwner as listInvestorEventByOwnerService,
  updateStatusInvestorProvider as updateStatusInvestorProviderService,
  detailInvestorEventByOwner as detailInvestorEventByOwnerService,
  approveInvestorOwner as approveInvestorOwnerService,
  pinInvestorOwnerEventOwner as pinInvestorOwnerEventOwnerService,
  detailInvestorProviderOwner as detailInvestorProviderOwnerService,
  listInvestorProviderOwner as listInvestorProviderOwnerService,
  pinInvestorOwnerProviderOwner as pinInvestorOwnerProviderOwnerService,
  updateIsDoneInvestorOwnerEvent as updateIsDoneInvestorOwnerEventService,
  listInvestorProviderRequestOwner as listInvestorProviderRequestOwnerService,
} from "../../services/investor/owner"
import {
  GLOBAL_MESSAGES
} from "../../consts/globalMessages"
import {
  loggerErrorApi
} from '../../middlewares/log'

const InviteInvestorSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    projectId: Joi.string().required(),
    email: Joi.string().email().required(),
  })

  validateRequest(req, next, schema)
}

const InviteInvestor = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    projectId,
    email
  } = req.body
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  inviteInvestorService({
    projectId,
    address,
    email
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

const ListInvestorSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    projectId: Joi.string().required(),
    page: Joi.number().empty(""),
    sort: Joi.string().empty(""),
    limit: Joi.number().empty(""),
    ownerApprove: Joi.boolean().allow(null),
    name: Joi.string().empty(""),
    address: Joi.string().empty("")
  })

  validateRequest(req, next, schema)
}

const ListInvestor = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    projectId,
    page,
    sort,
    limit,
    ownerApprove,
    name,
    address: investorAddress
  } = req.body
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  listInvestorService({
    projectId,
    page,
    sort,
    limit,
    ownerApprove,
    name,
    investorAddress,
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

const UpdateIsDoneInvestorOwnerEventSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    eventId: Joi.string().required(),
    providerId: Joi.string().required(),
  })

  validateRequest(req, next, schema)
}

const UpdateIsDoneInvestorOwnerEvent = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    eventId,
    providerId,
  } = req.body
  const {
    user
  }: any = req
  const userId = user._id ? user._id : null
  updateIsDoneInvestorOwnerEventService({
    userId,
    eventId,
    providerId,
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

const DetailInvestorSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    investorInfoId: Joi.string().required(),
  })

  validateRequest(req, next, schema)
}

const DetailInvestor = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    investorInfoId
  } = req.body
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  detailInvestorService({
    investorInfoId,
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

const ListInvestorEventOwnerSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    projectId: Joi.string().required(),
    provideId: Joi.string().required(),
    sortBy: Joi.number().required(),
    sort: Joi.string().empty(""),
    page: Joi.number().required(),
    limit: Joi.number().required(),
  })

  validateRequest(req, next, schema)
}

const ListInvestorEventOwner = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    projectId,
    provideId,
    sortBy,
    sort,
    page,
    limit
  } = req.body
  const {
    user
  }: any = req
  const userId = user._id ? user._id : null
  listInvestorEventByOwnerService({
    userId,
    projectId,
    provideId,
    sortBy,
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

const DetailInvestorEventOwnerSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    event: Joi.string().required()
  })

  validateRequest(req, next, schema)
}

const DetailInvestorEventOwner = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    event
  } = req.body
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  detailInvestorEventByOwnerService({
    address,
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

const UpdateInvestorProviderSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    investorProviderId: Joi.string().required(),
    status: Joi.string().required(),
  })

  validateRequest(req, next, schema)
}

const UpdateInvestorProvider = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    investorProviderId,
    status,
  } = req.body
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  updateStatusInvestorProviderService({
    address,
    investorProviderId,
    status,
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

const ApproveInvestorOwnerSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    project: Joi.string().required(),
    investorInfo: Joi.string().required(),
  })

  validateRequest(req, next, schema)
}

const ApproveInvestorOwner = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    project,
    investorInfo
  } = req.body
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  approveInvestorOwnerService({
    address,
    project,
    investorInfo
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

const InvestorOwnerEventPinSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    eventId: Joi.string().required(),
    projectId: Joi.string().required(),
  })

  validateRequest(req, next, schema)
}

const InvestorOwnerEventPin = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    eventId,
    projectId,
  } = req.body
  const {
    user
  }: any = req
  const userId = user._id ? user._id : null
  pinInvestorOwnerEventOwnerService({
    userId,
    eventId,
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


const DetailInvestorProviderOwnerSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    investorProviderId: Joi.string().required(),
  })

  validateRequest(req, next, schema)
}

const DetailInvestorProviderOwner = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    investorProviderId,
  } = req.body
  detailInvestorProviderOwnerService({
    investorProviderId,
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

const ListInvestorProviderOwnerSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    projectId: Joi.string().required(),
    sortBy: Joi.number().required(),
    type: Joi.string().required(),
    search: Joi.string().empty(""),
    eventStatus: Joi.string().required(),
    sort: Joi.string().empty(""),
    page: Joi.number().required(),
    limit: Joi.number().required(),
  })

  validateRequest(req, next, schema)
}

const ListInvestorProviderOwner = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    projectId,
    sortBy,
    type,
    search,
    eventStatus,
    sort,
    page,
    limit
  } = req.body
  listInvestorProviderOwnerService({
    projectId,
    sortBy,
    type,
    search,
    eventStatus,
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

const PinInvestorProviderOwnerSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    projectId: Joi.string().required(),
    providerId: Joi.string().required(),
  })

  validateRequest(req, next, schema)
}

const PinInvestorProviderOwner = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    projectId,
    providerId,
  } = req.body
  const {
    user
  }: any = req
  const userId = user._id ? user._id : null
  pinInvestorOwnerProviderOwnerService({
    userId,
    projectId,
    providerId,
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

const ListInvestorProviderRequestOwnerSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    investorId: Joi.string().required(),
    projectId: Joi.string().required(),
    sortBy: Joi.number().required(),
    search: Joi.string().empty(""),
    status: Joi.string().required(),
    eventStatus: Joi.string().required(),
    sort: Joi.string().empty(""),
    page: Joi.number().required(),
    limit: Joi.number().required(),
  })

  validateRequest(req, next, schema)
}

const ListInvestorProviderRequestOwner = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    investorId,
    projectId,
    sortBy,
    search,
    status,
    eventStatus,
    sort,
    page,
    limit
  } = req.body
  listInvestorProviderRequestOwnerService({
    investorId,
    projectId,
    sortBy,
    search,
    status,
    eventStatus,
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
  InviteInvestorSchema,
  InviteInvestor,
  ListInvestorSchema,
  ListInvestor,
  DetailInvestorSchema,
  DetailInvestor,
  ListInvestorEventOwnerSchema,
  ListInvestorEventOwner,
  UpdateInvestorProviderSchema,
  UpdateInvestorProvider,
  DetailInvestorEventOwnerSchema,
  DetailInvestorEventOwner,
  ApproveInvestorOwner,
  ApproveInvestorOwnerSchema,
  InvestorOwnerEventPinSchema,
  InvestorOwnerEventPin,
  DetailInvestorProviderOwnerSchema,
  DetailInvestorProviderOwner,
  ListInvestorProviderOwnerSchema,
  ListInvestorProviderOwner,
  PinInvestorProviderOwnerSchema,
  PinInvestorProviderOwner,
  UpdateIsDoneInvestorOwnerEventSchema,
  UpdateIsDoneInvestorOwnerEvent,
  ListInvestorProviderRequestOwnerSchema,
  ListInvestorProviderRequestOwner
}