import {
  NextFunction,
  Request,
  Response
} from "express"
import Joi from "joi"
import validateRequest from "../../middlewares/validateRequest"
import {
  listTransactionToken as listTransactionTokenService,
  ownerMarketingAnalysis as ownerMarketingAnalysisService,
  ownerHeatmapAnalysis as ownerHeatmapAnalysisService,
  ownerScoreSystem as ownerScoreSystemService,
  ownerOfficialAnalysis as ownerOfficialAnalysisService,
  ownerListHolderAnalysis as ownerListHolderAnalysisService,
  ownerProductAnalysis as ownerProductAnalysisService,
  ownerProductPerformanceAnalysis as ownerProductPerformanceAnalysisService,
  ownerProductAccessAnalysis as ownerProductAccessAnalysisService,
  ownerProductBestPracticesAnalysis as ownerProductBestPracticesAnalysisService,
  ownerProductSeoAnalysis as ownerProductSeoAnalysisService,
  ownerProductHeaderAnalysis as ownerProductHeaderAnalysisService,
  ownerVotingAnalysis as ownerVotingAnalysisService,
  ownerProjectRankingAnalysis as ownerProjectRankingAnalysisService
} from "../../services/openapi/analysis"
import {
  GLOBAL_MESSAGES
} from "../../consts/globalMessages"
import {
  loggerErrorApi
} from '../../middlewares/log'

const listTransactionTokenSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    apiKey: Joi.string().required(),
    day: Joi.number().required(),
    projectId: Joi.string().required(),
  })

  validateRequest(req, next, schema)
}

const listTransactionToken = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const apiKey = req.query.apiKey
  const day = req.query.day
  const projectId = req.query.projectId
  listTransactionTokenService({
    apiKey,
    day,
    projectId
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

const ownerMarketingAnalysisSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    apiKey: Joi.string().required(),
    projectId: Joi.string().required(),
  })

  validateRequest(req, next, schema)
}

const ownerMarketingAnalysis = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const apiKey = req.query.apiKey
  const projectId = req.query.projectId
  ownerMarketingAnalysisService({
    apiKey,
    projectId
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

const ownerHeatmapAnalysisSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    apiKey: Joi.string().required(),
    projectId: Joi.string().required(),
  })

  validateRequest(req, next, schema)
}

const ownerHeatmapAnalysis = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const apiKey = req.query.apiKey
  const projectId = req.query.projectId
  ownerHeatmapAnalysisService({
    apiKey,
    projectId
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

const ownerScoreSystemSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    apiKey: Joi.string().required(),
    projectId: Joi.string().required(),
  })

  validateRequest(req, next, schema)
}

const ownerScoreSystem = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const apiKey = req.query.apiKey
  const projectId = req.query.projectId
  ownerScoreSystemService({
    apiKey,
    projectId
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

const ownerOfficialAnalysisSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    apiKey: Joi.string().required(),
    projectId: Joi.string().required(),
  })

  validateRequest(req, next, schema)
}

const ownerOfficialAnalysis = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const apiKey = req.query.apiKey
  const projectId = req.query.projectId
  ownerOfficialAnalysisService({
    apiKey,
    projectId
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

const ownerListHolderAnalysisSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    apiKey: Joi.string().required(),
    projectId: Joi.string().required(),
  })

  validateRequest(req, next, schema)
}

const ownerListHolderAnalysis = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const apiKey = req.query.apiKey
  const projectId = req.query.projectId
  ownerListHolderAnalysisService({
    apiKey,
    projectId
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

const ownerProductAnalysisSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    apiKey: Joi.string().required(),
    projectId: Joi.string().required(),
  })

  validateRequest(req, next, schema)
}

const ownerProductAnalysis = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const apiKey = req.query.apiKey
  const projectId = req.query.projectId
  ownerProductAnalysisService({
    apiKey,
    projectId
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

const ownerProductPerformanceAnalysisSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    apiKey: Joi.string().required(),
    projectId: Joi.string().required(),
  })

  validateRequest(req, next, schema)
}

const ownerProductPerformanceAnalysis = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const apiKey = req.query.apiKey
  const projectId = req.query.projectId
  ownerProductPerformanceAnalysisService({
    apiKey,
    projectId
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

const ownerProductAccessAnalysisSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    apiKey: Joi.string().required(),
    projectId: Joi.string().required(),
  })

  validateRequest(req, next, schema)
}

const ownerProductAccessAnalysis = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const apiKey = req.query.apiKey
  const projectId = req.query.projectId
  ownerProductAccessAnalysisService({
    apiKey,
    projectId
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

const ownerProductBestPracticesAnalysisSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    apiKey: Joi.string().required(),
    projectId: Joi.string().required(),
  })

  validateRequest(req, next, schema)
}

const ownerProductBestPracticesAnalysis = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const apiKey = req.query.apiKey
  const projectId = req.query.projectId
  ownerProductBestPracticesAnalysisService({
    apiKey,
    projectId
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

const ownerProductSeoAnalysisSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    apiKey: Joi.string().required(),
    projectId: Joi.string().required(),
  })

  validateRequest(req, next, schema)
}

const ownerProductSeoAnalysis = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const apiKey = req.query.apiKey
  const projectId = req.query.projectId
  ownerProductSeoAnalysisService({
    apiKey,
    projectId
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

const ownerProductHeaderAnalysisSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    apiKey: Joi.string().required(),
    projectId: Joi.string().required(),
  })

  validateRequest(req, next, schema)
}

const ownerProductHeaderAnalysis = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const apiKey = req.query.apiKey
  const projectId = req.query.projectId
  ownerProductHeaderAnalysisService({
    apiKey,
    projectId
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

const ownerVotingAnalysisSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    apiKey: Joi.string().required(),
    projectId: Joi.string().required(),
    sort: Joi.string(),
    type: Joi.string(),
    page: Joi.number(),
    limit: Joi.number()
  })

  validateRequest(req, next, schema)
}

const ownerVotingAnalysis = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const apiKey = req.query.apiKey
  const projectId = req.query.projectId
  const sort = req.query.sort
  const type = req.query.type
  const page = req.query.page
  const limit = req.query.limit
  ownerVotingAnalysisService({
    apiKey,
    projectId,
    sort,
    type,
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

const ownerProjectRankingAnalysisSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    apiKey: Joi.string().required(),
    projectId: Joi.string().required(),
    reportDate: Joi.number(),
    sort: Joi.string(),
    type: Joi.string(),
    page: Joi.number(),
    limit: Joi.number()
  })

  validateRequest(req, next, schema)
}

const ownerProjectRankingAnalysis = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const apiKey = req.query.apiKey
  const projectId = req.query.projectId
  const reportDate = req.query.reportDate
  const sort = req.query.sort
  const type = req.query.type
  const page = req.query.page
  const limit = req.query.limit
  ownerProjectRankingAnalysisService({
    apiKey,
    projectId,
    reportDate,
    sort,
    type,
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
  listTransactionTokenSchema,
  listTransactionToken,
  ownerMarketingAnalysisSchema,
  ownerMarketingAnalysis,
  ownerHeatmapAnalysisSchema,
  ownerHeatmapAnalysis,
  ownerScoreSystemSchema,
  ownerScoreSystem,
  ownerOfficialAnalysisSchema,
  ownerOfficialAnalysis,
  ownerListHolderAnalysisSchema,
  ownerListHolderAnalysis,
  ownerProductAnalysisSchema,
  ownerProductAnalysis,
  ownerProductPerformanceAnalysisSchema,
  ownerProductPerformanceAnalysis,
  ownerProductAccessAnalysisSchema,
  ownerProductAccessAnalysis,
  ownerProductBestPracticesAnalysisSchema,
  ownerProductBestPracticesAnalysis,
  ownerProductSeoAnalysisSchema,
  ownerProductSeoAnalysis,
  ownerProductHeaderAnalysisSchema,
  ownerProductHeaderAnalysis,
  ownerVotingAnalysisSchema,
  ownerVotingAnalysis,
  ownerProjectRankingAnalysisSchema,
  ownerProjectRankingAnalysis
}