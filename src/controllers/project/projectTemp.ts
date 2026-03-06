import {
  NextFunction,
  Request,
  Response
} from "express"
import Joi from "joi"
import validateRequest from "../../middlewares/validateRequest"
import {
  createProject as createProjectService,
  updateProject as updateProjectService,
  detailProject as detailProjectService,
  listProject as listProjectService,
  sendEmailVerifyCodeTemp as sendEmailVerifileCodeTempService,
  getListByIdCoinMarketCap as getListByIdCoinMarketCapService,
  listProjectFrom as listProjectFromService,
  approveProjectFrom as approveProjectFromService
} from "../../services/project/projectTemp"
import {
  GLOBAL_MESSAGES
} from "../../consts/globalMessages"
import {
  loggerErrorApi
} from '../../middlewares/log'

const CreateProjectSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    name: Joi.string().required(),
    nameToken: Joi.string().required(),
    whitePaper: Joi.string().required().uri({ scheme: ['http', 'https'] }).regex(/\.pdf$/),
    position: Joi.string().required(),
    verifyOwnerProject: Joi.string().required(),
    verifyCodeOwnerProject: Joi.string().required(),
    onePager: Joi.string().empty(""),
    tokenomics: Joi.string().empty(""),
    addressToken: Joi.string().required(),
    description: Joi.string().required(),
    icon: Joi.string().required(),
    onChain: Joi.string().required(),
    onChainId: Joi.string().empty(""),
    startDate: Joi.number().required(),
    tags: Joi.array().required(),
    contacts: Joi.array().min(1).required(),
    statusApprove: Joi.string().required(),
    supply: Joi.number().unsafe().required(),
    maxSupply: Joi.number().unsafe().required(),
    totalSupply: Joi.number().unsafe().required(),
    exchange: Joi.array(),
    headerImg: Joi.string(),
    thumbnail: Joi.string(),
    statusProject: Joi.string(),
    isFreeToPlay: Joi.boolean(),
  }).or("onChain", "onChainId")

  validateRequest(req, next, schema)
}

const CreateProject = async (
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
    nameToken,
    position,
    verifyOwnerProject,
    verifyCodeOwnerProject,
    whitePaper,
    onePager,
    tokenomics,
    addressToken,
    description,
    icon,
    onChain,
    onChainId,
    startDate,
    tags,
    contacts,
    statusApprove,
    supply,
    maxSupply,
    totalSupply,
    exchange,
    headerImg,
    thumbnail,
    statusProject,
    isFreeToPlay,
  } = req.body
  createProjectService({
    userId,
    name,
    nameToken,
    position,
    verifyOwnerProject,
    verifyCodeOwnerProject,
    whitePaper,
    onePager,
    tokenomics,
    addressToken,
    description,
    icon,
    onChain,
    onChainId,
    startDate,
    tags,
    contacts,
    statusApprove,
    supply,
    maxSupply,
    totalSupply,
    exchange,
    headerImg,
    thumbnail,
    statusProject,
    isFreeToPlay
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

const DetailProject = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const id = req.params.id
  const {
    user
  }: any = req
  const userId = user._id ? user._id : ""
  detailProjectService(
    id,
    userId,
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

const ListProjectSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    address: Joi.string().empty(""),
    tags: Joi.string().empty(""),
    onChain: Joi.string().empty(""),
    statusApprove: Joi.string().empty(""),
    page: Joi.number().empty(""),
    name: Joi.string().empty(""),
    nameToken: Joi.string().empty(""),
  })

  validateRequest(req, next, schema)
}

const ListProject = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  const userId = user._id ? user._id : ""
  const {
    tags,
    onChain,
    statusApprove,
    page,
    name,
    nameToken
  } = req.body
  listProjectService({
    tags,
    onChain,
    statusApprove,
    page,
    address,
    userId,
    name,
    nameToken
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

const UpdateProjectSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    projectTempId: Joi.string().required(),
    name: Joi.string().required(),
    nameToken: Joi.string().required(),
    position: Joi.string().required(),
    verifyOwnerProject: Joi.string().required(),
    verifyCodeOwnerProject: Joi.string().required(),
    whitePaper: Joi.string().required().uri({ scheme: ['http', 'https'] }).regex(/\.pdf$/),
    onePager: Joi.string().empty(""),
    tokenomics: Joi.string().empty(""),
    addressToken: Joi.string().required(),
    description: Joi.string().required(),
    icon: Joi.string().required(),
    onChain: Joi.string().required(),
    onChainId: Joi.string().empty(""),
    startDate: Joi.number().required(),
    tags: Joi.array().required(),
    contacts: Joi.array().min(1).required(),
    statusApprove: Joi.string().required(),
    supply: Joi.number().unsafe().required(),
    maxSupply: Joi.number().unsafe().required(),
    totalSupply: Joi.number().unsafe().required(),
    exchange: Joi.array(),
    headerImg: Joi.string(),
    thumbnail: Joi.string(),
    statusProject: Joi.string(),
    isFreeToPlay: Joi.boolean(),
  }).or("onChain", "onChainId")

  validateRequest(req, next, schema)
}

const UpdateProject = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    projectTempId,
    name,
    nameToken,
    position,
    verifyOwnerProject,
    verifyCodeOwnerProject,
    whitePaper,
    onePager,
    tokenomics,
    addressToken,
    description,
    icon,
    onChain,
    onChainId,
    startDate,
    tags,
    contacts,
    statusApprove,
    supply,
    maxSupply,
    totalSupply,
    exchange,
    headerImg,
    thumbnail,
    statusProject,
    isFreeToPlay
  } = req.body
  updateProjectService({
    projectTempId,
    name,
    nameToken,
    position,
    verifyOwnerProject,
    verifyCodeOwnerProject,
    whitePaper,
    onePager,
    tokenomics,
    addressToken,
    description,
    icon,
    onChain,
    onChainId,
    startDate,
    tags,
    contacts,
    statusApprove,
    supply,
    maxSupply,
    totalSupply,
    exchange,
    headerImg,
    thumbnail,
    statusProject,
    isFreeToPlay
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

const SendCodeEmailSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    email: Joi.string().email().required(),
  })

  validateRequest(req, next, schema)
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
  sendEmailVerifileCodeTempService({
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

const GetListByIdCoinMarketCap = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  getListByIdCoinMarketCapService().then((result) => {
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

const ListProjectFromSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    address: Joi.string().empty(""),
    tags: Joi.string().empty(""),
    onChain: Joi.string().empty(""),
    statusApprove: Joi.string().empty(""),
    page: Joi.number().required(),
    limit: Joi.number().required(),
    name: Joi.string().empty(""),
    nameToken: Joi.string().empty(""),
  })

  validateRequest(req, next, schema)
}

const ListProjectFrom = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  const userId = user._id ? user._id : ""
  const {
    tags,
    onChain,
    statusApprove,
    page,
    limit,
    name,
    nameToken
  } = req.body
  listProjectFromService({
    tags,
    onChain,
    statusApprove,
    page,
    limit,
    address,
    userId,
    name,
    nameToken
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

const ApproveProjectFromSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    projectTempId: Joi.string().required(),
    statusApprove: Joi.string().required()
  })

  validateRequest(req, next, schema)
}

const ApproveProjectFrom = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const userId = user._id ? user._id : ""
  const {
    projectTempId,
    statusApprove,
  } = req.body
  approveProjectFromService({
    userId,
    projectTempId,
    statusApprove,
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
  CreateProjectSchema,
  CreateProject,
  UpdateProjectSchema,
  UpdateProject,
  DetailProject,
  ListProjectSchema,
  ListProject,
  SendCodeEmailSchema,
  SendCodeEmailJudges,
  GetListByIdCoinMarketCap,
  ListProjectFromSchema,
  ListProjectFrom,
  ApproveProjectFromSchema,
  ApproveProjectFrom
}