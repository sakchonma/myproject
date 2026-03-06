import {
  NextFunction,
  Request,
  Response
} from "express"
import Joi from "joi"
import validateRequest from "../../middlewares/validateRequest"
import {
  likeProject as likeProjectService,
  followProject as followProjectService,
  detailProject as detailProjectService,
  listProject as listProjectService,
  detailAllPartner as detailAllPartnerService,
  detailAllRoadmap as detailAllRoadmapService,
  detailAllArticle as detailAllArticleService,
  listProjectFollow as listProjectFollowService,
  detailAllTeamAndAdvisor as detailAllTeamAndAdvisorService
} from "../../services/project/project"
import {
  GLOBAL_MESSAGES
} from "../../consts/globalMessages"
import {
  loggerErrorApi
} from '../../middlewares/log'

const DetailProjectSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    projectId: Joi.string().empty(""),
    name: Joi.string().empty(""),
    nameToken: Joi.string().empty("")
  })

  validateRequest(req, next, schema)
}

const DetailProject = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    projectId,
    name,
    nameToken
  } = req.body
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  const userId = user._id ? user._id : ""
  const ipAddress = req.ip
  detailProjectService({
    userId,
    address,
    projectId,
    name,
    nameToken,
    ipAddress,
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

const ListProjectSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    tags: Joi.string().empty(""),
    page: Joi.number().empty(""),
    sort: Joi.string().required(),
    limit: Joi.number().required(),
    type: Joi.string().empty(""),
    name: Joi.string().empty(""),
    nameToken: Joi.string().empty(""),
    sortAsc: Joi.boolean().empty(""),
    onChain: Joi.string().empty(""),
    statusProject: Joi.string().empty(""),
    isFreeToPlay: Joi.boolean().empty(""),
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
    sort,
    page,
    limit,
    type,
    name,
    nameToken,
    sortAsc,
    onChain,
    statusProject,
    isFreeToPlay
  } = req.body
  listProjectService({
    tags,
    sort,
    page,
    limit,
    type,
    name,
    nameToken,
    sortAsc,
    onChain,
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

const LikeProjectSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    projectId: Joi.string().required(),
  })

  validateRequest(req, next, schema)
}

const LikeProject = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    projectId,
  } = req.body

  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  const userId = user._id
  likeProjectService({
    address,
    userId,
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

const FollowProjectSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    projectId: Joi.string().required(),
  })

  validateRequest(req, next, schema)
}

const FollowProject = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    projectId,
  } = req.body
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  const userId = user._id
  followProjectService({
    address,
    userId,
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

const ListPartnerSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    projectId: Joi.string().required(),
    page: Joi.number().required(),
    limit: Joi.number().required(),
  })

  validateRequest(req, next, schema)
}

const ListPartner = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    projectId,
    page,
    limit,
  } = req.body
  detailAllPartnerService({
    projectId,
    page,
    limit,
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

const ListRoadmapSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    projectId: Joi.string().required(),
    page: Joi.number().required(),
    limit: Joi.number().required(),
  })

  validateRequest(req, next, schema)
}

const ListRoadmap = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    projectId,
    page,
    limit,
  } = req.body
  detailAllRoadmapService({
    projectId,
    page,
    limit,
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

const ListArticleSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    projectId: Joi.string().required(),
    page: Joi.number().required(),
    limit: Joi.number().required(),
  })

  validateRequest(req, next, schema)
}

const ListArticle = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    projectId,
    page,
    limit,
  } = req.body
  detailAllArticleService({
    projectId,
    page,
    limit,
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

const ListProjectFollowSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    page: Joi.number().required(),
    limit: Joi.number().required(),
    tags: Joi.string().empty(""),
  })

  validateRequest(req, next, schema)
}

const ListProjectFollow = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    page,
    limit,
    tags,
  } = req.body
  const {
    user
  }: any = req
  const profileId = user._id ? user._id : ""
  listProjectFollowService({
    profileId,
    page,
    limit,
    tags,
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

const ListTeamAndAdvisorSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    projectId: Joi.string().required(),
    page: Joi.number().empty(""),
    limit: Joi.number().empty(""),
    sort: Joi.string().empty(""),
  })

  validateRequest(req, next, schema)
}

const ListTeamAndAdvisor = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    projectId,
    page,
    limit,
    sort
  } = req.body
  detailAllTeamAndAdvisorService({
    projectId,
    page,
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

export {
  DetailProjectSchema,
  DetailProject,
  ListProjectSchema,
  ListProject,
  FollowProjectSchema,
  FollowProject,
  LikeProjectSchema,
  LikeProject,
  ListPartnerSchema,
  ListPartner,
  ListRoadmapSchema,
  ListRoadmap,
  ListArticleSchema,
  ListArticle,
  ListProjectFollowSchema,
  ListProjectFollow,
  ListTeamAndAdvisorSchema,
  ListTeamAndAdvisor
}