import {
  NextFunction,
  Request,
  Response
} from "express"
import Joi from "joi"
import validateRequest from "../../middlewares/validateRequest"
import {
  createInvestorProvider as createInvestorProviderService,
  updateInvestorProvider as updateInvestorProviderService,
  listInvestorProvider as listInvestorProviderService,
  detailInvestorProvider as detailInvestorProviderService,
  listAllInvestorProviderEventByProject as listAllInvestorProviderEventByProjectService,
  listInvestorProviderByKey as listInvestorProviderByKeyService,
} from "../../services/investor/investorProvider"
import {
  GLOBAL_MESSAGES
} from "../../consts/globalMessages"
import {
  loggerErrorApi
} from '../../middlewares/log'


const CreateInvestorProviderSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    projectId: Joi.string().required(),
    message: Joi.string().max(1000).required(),
    isUse: Joi.boolean().empty(""),
    title: Joi.string().max(250).required(),
  })

  validateRequest(req, next, schema)
}

const CreateInvestorProvider = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    projectId,
    message,
    isUse,
    title
  } = req.body
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  createInvestorProviderService({
    address,
    projectId,
    message,
    isUse,
    title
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
    message: Joi.string().empty(""),
    role: Joi.string().empty(""),
    status: Joi.string().empty(""),
    title: Joi.string().empty(""),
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
    message,
    role,
    status,
    title
  } = req.body
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  updateInvestorProviderService({
    address,
    investorProviderId,
    message,
    role,
    status,
    title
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

const ListInvestorProviderSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    projectId: Joi.string().required(),
    sortBy: Joi.number().required(),
    type: Joi.string().required(),
    search: Joi.string().empty(""),
    status: Joi.string().empty(""),
    sort: Joi.string().empty(""),
    page: Joi.number().required(),
    limit: Joi.number().required(),
  })

  validateRequest(req, next, schema)
}

const ListInvestorProvider = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    projectId,
    sortBy,
    type,
    search,
    status,
    sort,
    page,
    limit
  } = req.body
  const {
    user
  }: any = req
  const userId = user._id ? user._id : null
  listInvestorProviderService({
    userId,
    projectId,
    sortBy,
    type,
    search,
    status,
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

const DetailInvestorProviderSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    investorProviderId: Joi.string().required(),
  })

  validateRequest(req, next, schema)
}

const DetailInvestorProvider = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    investorProviderId,
  } = req.body
  detailInvestorProviderService({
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


const ListAllInvestorProviderEventByProjectSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    projectId: Joi.string().required(),
    provideId: Joi.string().required(),
    sort: Joi.string().empty(""),
    sortBy: Joi.number().required(),
    page: Joi.number().required(),
    limit: Joi.number().required(),
  })

  validateRequest(req, next, schema)
}

const ListAllInvestorProviderEventByProject = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    projectId,
    provideId,
    sort,
    sortBy,
    page,
    limit
  } = req.body
  const {
    user
  }: any = req
  const userId = user._id ? user._id : null
  listAllInvestorProviderEventByProjectService({
    userId,
    projectId,
    provideId,
    sort,
    sortBy,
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

const ListInvestorProviderByKey = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    key,
  } = req.params
  listInvestorProviderByKeyService({
    key,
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
  CreateInvestorProviderSchema,
  CreateInvestorProvider,
  UpdateInvestorProviderSchema,
  UpdateInvestorProvider,
  ListInvestorProviderSchema,
  ListInvestorProvider,
  DetailInvestorProviderSchema,
  DetailInvestorProvider,
  ListAllInvestorProviderEventByProjectSchema,
  ListAllInvestorProviderEventByProject,
  ListInvestorProviderByKey,
}