import {
  NextFunction,
  Request,
  Response
} from "express"
import Joi from "joi"
import validateRequest from "../../../middlewares/validateRequest"
import {
  approveProject as approveProjectService,
  detailProject as detailProjectService,
  listProject as listProjectService,
  listUnverifyExchange as listUnverifyExchangeService,
  updateProject as updateProjectService,
  fetchFromCoinMarketCap as fetchFromCoinMarketCapService,
  fetchDataFromUAT as fetchDataFromUATService,
} from "../../../services/admin/project/projectTemp"
import {
  GLOBAL_MESSAGES
} from "../../../consts/globalMessages"
import {
  loggerErrorApi
} from '../../../middlewares/log'

const DetailProject = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const id = req.params.id
  detailProjectService(
    id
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
    name: Joi.string().trim().empty(""),
    nameToken: Joi.string().trim().empty(""),
    sort: Joi.string().empty(""),
    limit: Joi.number().empty(""),
  })

  validateRequest(req, next, schema)
}

const ListProject = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    tags,
    onChain,
    statusApprove,
    page,
    address,
    name,
    nameToken,
    limit,
    sort
  } = req.body
  listProjectService({
    tags,
    onChain,
    statusApprove,
    page,
    address,
    name,
    nameToken,
    limit,
    sort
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

const ApproveProjectSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    projectTempId: Joi.string().required(),
    statusApprove: Joi.string().valid('Approve', 'Reject').required(),
    text: Joi.string(),
  })

  validateRequest(req, next, schema)
}

const ApproveProject = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    projectTempId,
    statusApprove,
    text
  } = req.body
  approveProjectService({
    projectTempId,
    statusApprove,
    text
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

const ListUnverifyExchange = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  listUnverifyExchangeService().then((result) => {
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
    position: Joi.string().empty(""),
    verifyOwnerProject: Joi.string().required(),
    verifyCodeOwnerProject: Joi.string().required(),
    whitePaper: Joi.string().empty(""),
    onePager: Joi.string().empty(""),
    tokenomics: Joi.string().empty(""),
    addressToken: Joi.string().empty("").allow(null),
    description: Joi.string().empty(""),
    icon: Joi.string().required(),
    onChain: Joi.string().empty(""),
    onChainId: Joi.string().empty(""),
    startDate: Joi.number().allow(null),
    tags: Joi.array().required(),
    contacts: Joi.array().required(),
    statusApprove: Joi.string().empty(""),
    supply: Joi.number().unsafe().allow(null),
    maxSupply: Joi.number().unsafe().allow(null),
    totalSupply: Joi.number().unsafe().allow(null),
    exchange: Joi.array(),
    headerImg: Joi.string().empty(""),
    thumbnail: Joi.string().empty(""),
    statusProject: Joi.string().empty(""),
    isFreeToPlay: Joi.boolean(),
  })

  validateRequest(req, next, schema)
}

const UpdateProject = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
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
    address,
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

const FetchFromCoinMarketCapSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    categoryId: Joi.string().required(),
  })

  validateRequest(req, next, schema)
}
const FetchFromCoinMarketCap = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    categoryId
  } = req.body
  const {
    user,
  }: any = req
  const userId = user._id ? user._id : ""
  fetchFromCoinMarketCapService({
    userId,
    categoryId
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

const FetchDataFromUAT = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const userId = user._id ? user._id : ""
  fetchDataFromUATService({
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
  DetailProject,
  ListProjectSchema,
  ListProject,
  ApproveProjectSchema,
  ApproveProject,
  ListUnverifyExchange,
  UpdateProjectSchema,
  UpdateProject,
  FetchFromCoinMarketCap,
  FetchFromCoinMarketCapSchema,
  FetchDataFromUAT
}