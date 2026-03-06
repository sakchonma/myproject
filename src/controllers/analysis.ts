import {
  NextFunction,
  Request,
  Response
} from "express"
import Joi from "joi"
import validateRequest from "../middlewares/validateRequest"
import {
  marketingAnalysis as marketingService,
  ownerMarketingAnalysis as ownerMarketingService,
  ownerHeatmapAnalysis as ownerHeatmapService,
  ownerScoreSystem as ownerScoreSystemService,
  officialAnalysis as officialService,
  ownerOfficialAnalysis as ownerOfficialService,
  productAnalysis as productService,
  ownerProductAnalysis as ownerProductService,
  ownerProductHeaderAnalysis as ownerProductHeaderService,
  ownerPerformanceAnalysis as ownerPerformanceService,
  ownerListTransactionTokenForDownload as ownerListTransactionTokenForDownloadService,
  ownerHeatmapAnalysisForDownload as ownerHeatmapAnalysisForDownloadService,
  ownerMentionedDayAnalysisForDownload as ownerMentionedDayAnalysisForDownloadService,
  listTokenHolderForDownload as listTokenHolderForDownloadService,
  ownerAccessAnalysis as ownerAccessService,
  ownerBestPracticesAnalysis as ownerBestPracticeService,
  ownerSeoAnalysis as ownerSeoService,
  ownerProductLightHouseAnalysis as ownerProductLightHouseService,
  checkPermissions as checkPermissionsService,
  ownerVoting as ownerVotingService,
  ownerMarketingAnalysisDownload as ownerMarketingAnalysisDownloadService,
  ownerOfficialAnalysisDownload as ownerOfficialAnalysisDownloadService,
  ownerScoreSystemDownload as ownerScoreSystemDownloadService,
  ownerProjectRanking as ownerProjectRankingService
} from "../services/analysis"
import {
  GLOBAL_MESSAGES
} from "../consts/globalMessages"
import {
  loggerErrorApi
} from '../middlewares/log'
import path from "path"
import * as fs from "fs";
import { IOwnerAnalysis } from "../types/analysis"
const objectstocsv = require('objects-to-csv')

const marketingSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    projectId: Joi.string().required()
  })

  validateRequest(req, next, schema)
}

const ownerMarketingSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    projectId: Joi.string(),
    projectTempId: Joi.string()
  })

  validateRequest(req, next, schema)
}

const ownerHeatmapSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    projectId: Joi.string(),
    projectTempId: Joi.string()
  })

  validateRequest(req, next, schema)
}

const marketingAnalysis = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    projectId
  } = req.body
  marketingService({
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

const ownerMarketingAnalysis = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    projectId,
    projectTempId
  } = req.body
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  ownerMarketingService({
    projectId,
    address,
    projectTempId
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

const ownerHeatmapAnalysis = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    projectId,
    projectTempId
  } = req.body
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  ownerHeatmapService({
    projectId,
    address,
    projectTempId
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

const OwnerScoreSystemSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    projectId: Joi.string(),
    projectTempId: Joi.string()
  })

  validateRequest(req, next, schema)
}

const OwnerScoreSystem = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    projectId,
    projectTempId
  } = req.body
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  ownerScoreSystemService({
    projectId,
    address,
    projectTempId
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

const OfficialSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    projectId: Joi.string().required()
  })

  validateRequest(req, next, schema)
}

const OfficialAnalysis = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    projectId
  } = req.body
  officialService({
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

const OwnerOfficialSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    projectId: Joi.string(),
    projectTempId: Joi.string()
  })

  validateRequest(req, next, schema)
}

const OwnerOfficialAnalysis = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    projectId,
    projectTempId
  } = req.body
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  ownerOfficialService({
    projectId,
    address,
    projectTempId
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

const OwnerListTransactionTokenForDownload = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    projectId,
    projectTempId,
    day
  } = req.body

  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  try {
    const result = await ownerListTransactionTokenForDownloadService({
      projectId,
      projectTempId,
      day,
      address,
    })
    const csv = new objectstocsv(result)
    // Save to file:
    const ran = Math.floor(Math.random() * 100)
    const fileIn = `../transactionToken${ran}.csv`
    const stringInput = path.join(__dirname, fileIn)
    await csv.toDisk(stringInput, { allColumns: true })
    res.download(stringInput, () => {
      fs.unlinkSync(stringInput)
    })
  } catch (error: any) {
    loggerErrorApi(res, 200, error)
    return res.status(200)
      .json({
        status: false,
        message: error
      })
  }
}

const OwnerHeatmapAnalysisForDownload = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    projectId,
    projectTempId
  } = req.body
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  try {
    const result = await ownerHeatmapAnalysisForDownloadService({
      projectId,
      projectTempId,
      address
    })
    const csv = new objectstocsv(result)
    // Save to file:
    const ran = Math.floor(Math.random() * 100)
    const fileIn = `../heatmapAnalysis${ran}.csv`
    const stringInput = path.join(__dirname, fileIn)
    await csv.toDisk(stringInput, { allColumns: true })
    res.download(stringInput, () => {
      fs.unlinkSync(stringInput)
    })
  } catch (error: any) {
    loggerErrorApi(res, 200, error)
    return res.status(200)
      .json({
        status: false,
        message: error
      })
  }
}

const OwnerMentionedDayAnalysisForDownloadSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    projectId: Joi.string(),
    projectTempId: Joi.string()
  })

  validateRequest(req, next, schema)
}

const OwnerMentionedDayAnalysisForDownload = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    projectId,
    projectTempId
  } = req.body
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  try {
    const result = await ownerMentionedDayAnalysisForDownloadService({
      projectId,
      projectTempId,
      address,
    })
    const csv = new objectstocsv(result)
    // Save to file:
    const ran = Math.floor(Math.random() * 100)
    const fileIn = `../mentionedDay${ran}.csv`
    const stringInput = path.join(__dirname, fileIn)
    await csv.toDisk(stringInput, { allColumns: true })
    res.download(stringInput, () => {
      fs.unlinkSync(stringInput)
    })
  } catch (error: any) {
    loggerErrorApi(res, 200, error)
    return res.status(200)
      .json({
        status: false,
        message: error
      })
  }
}

const ListHolderForDownloadSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    projectId: Joi.string(),
    projectTempId: Joi.string(),
  })

  validateRequest(req, next, schema)
}

const ListTokenHolderForDownload = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    projectId,
    projectTempId
  } = req.body

  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  try {
    const result = await listTokenHolderForDownloadService({
      projectId,
      projectTempId,
      address
    })
    const csv = new objectstocsv(result)
    // Save to file:
    const ran = Math.floor(Math.random() * 100)
    const fileIn = `../token-holders${ran}.csv`
    const stringInput = path.join(__dirname, fileIn)
    await csv.toDisk(stringInput, { allColumns: true })
    res.download(stringInput, () => {
      fs.unlinkSync(stringInput)
    })
  } catch (error: any) {
    loggerErrorApi(res, 200, error)
    return res.status(200)
      .json({
        status: false,
        message: error
      })
  }
}

const ProductSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    projectId: Joi.string().required()
  })

  validateRequest(req, next, schema)
}

const ProductAnalysis = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    projectId
  } = req.body
  productService({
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

const OwnerProductSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    projectId: Joi.string(),
    projectTempId: Joi.string()
  })

  validateRequest(req, next, schema)
}
const OwnerProductAnalysis = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    projectId,
    projectTempId
  } = req.body
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  ownerProductService({
    projectId,
    address,
    projectTempId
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
const OwnerPerformanceAnalysis = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    projectId,
    projectTempId
  } = req.body
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  ownerPerformanceService({
    projectId,
    address,
    projectTempId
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
const OwnerAccessAnalysis = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    projectId,
    projectTempId
  } = req.body
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  ownerAccessService({
    projectId,
    projectTempId,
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
const OwnerBestPracticeAnalysis = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    projectId,
    projectTempId
  } = req.body
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  ownerBestPracticeService({
    projectId,
    address,
    projectTempId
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
const OwnerSeoAnalysis = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    projectId,
    projectTempId
  } = req.body
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  ownerSeoService({
    projectId,
    address,
    projectTempId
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

const OwnerProductLightHouseAnalysis = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    projectId,
    projectTempId
  } = req.body
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  ownerProductLightHouseService({
    projectId,
    address,
    projectTempId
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
const OwnerProductHeaderAnalysis = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    projectId,
    projectTempId
  } = req.body
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  ownerProductHeaderService({
    projectId,
    address,
    projectTempId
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

const checkPermissionsSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    projectId: Joi.string().empty(""),
    projectTempId: Joi.string().empty("")
  })
  validateRequest(req, next, schema)
}

const checkPermissions = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    projectId,
    projectTempId
  } = req.body
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  checkPermissionsService({
    projectId,
    projectTempId,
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

const OwnerVotingSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    projectId: Joi.string(),
    projectTempId: Joi.string(),
    page: Joi.number().required(),
    sort: Joi.string().empty(""),
    limit: Joi.number().required(),
    type: Joi.string().empty(""),
  })

  validateRequest(req, next, schema)
}

const OwnerVoting = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    projectId,
    projectTempId,
    page,
    sort,
    limit,
    type
  } = req.body
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  ownerVotingService({
    projectId,
    address,
    projectTempId,
    page,
    sort,
    limit,
    type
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

const OwnerMarketingAnalysisDownload = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    projectId,
    projectTempId
  } = req.body

  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  try {
    const result = await ownerMarketingAnalysisDownloadService({
      projectId,
      projectTempId,
      address
    })
    const csv = new objectstocsv(result.data)
    // Save to file:
    const ran = Math.floor(Math.random() * 100)
    const fileIn = `../marketing-analysis${ran}.csv`
    const stringInput = path.join(__dirname, fileIn)
    await csv.toDisk(stringInput, { allColumns: true })
    res.download(stringInput, () => {
      fs.unlinkSync(stringInput)
    })
  } catch (error: any) {
    loggerErrorApi(res, 200, error)
    return res.status(200)
      .json({
        status: false,
        message: error
      })
  }
}

const OwnerOfficialAnalysisDownload = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    projectId,
    projectTempId
  } = req.body

  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  try {
    const result = await ownerOfficialAnalysisDownloadService({
      projectId,
      projectTempId,
      address
    })
    const csv = new objectstocsv(result.data)
    // Save to file:
    const ran = Math.floor(Math.random() * 100)
    const fileIn = `../marketing-analysis${ran}.csv`
    const stringInput = path.join(__dirname, fileIn)
    await csv.toDisk(stringInput, { allColumns: true })
    res.download(stringInput, () => {
      fs.unlinkSync(stringInput)
    })
  } catch (error: any) {
    loggerErrorApi(res, 200, error)
    return res.status(200)
      .json({
        status: false,
        message: error
      })
  }
}

const OwnerScoreSystemDownload = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    projectId,
    projectTempId
  } = req.body

  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  try {
    const result = await ownerScoreSystemDownloadService({
      projectId,
      projectTempId,
      address
    })
    const csv = new objectstocsv(result.data)
    // Save to file:
    const ran = Math.floor(Math.random() * 100)
    const fileIn = `../marketing-analysis${ran}.csv`
    const stringInput = path.join(__dirname, fileIn)
    await csv.toDisk(stringInput, { allColumns: true })
    res.download(stringInput, () => {
      fs.unlinkSync(stringInput)
    })
  } catch (error: any) {
    loggerErrorApi(res, 200, error)
    return res.status(200)
      .json({
        status: false,
        message: error
      })
  }
}

const OwnerProjectRankingSchema = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const schema = Joi.object({
    reportDate: Joi.number().required(),
    page: Joi.number().required(),
    limit: Joi.number().required(),
    sort: Joi.string().required(),
  })

  validateRequest(req, next, schema)
}

const OwnerProjectRanking = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    reportDate,
    page,
    limit,
    sort,
  } = req.body
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  ownerProjectRankingService({
    reportDate,
    address,
    page,
    limit,
    sort,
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
  marketingSchema,
  marketingAnalysis,
  ownerMarketingSchema,
  ownerMarketingAnalysis,
  ownerHeatmapSchema,
  ownerHeatmapAnalysis,
  OwnerScoreSystemSchema,
  OwnerScoreSystem,
  OfficialSchema,
  OfficialAnalysis,
  OwnerOfficialSchema,
  OwnerOfficialAnalysis,
  ProductSchema,
  ProductAnalysis,
  OwnerProductSchema,
  OwnerProductAnalysis,
  OwnerPerformanceAnalysis,
  OwnerListTransactionTokenForDownload,
  OwnerHeatmapAnalysisForDownload,
  OwnerMentionedDayAnalysisForDownload,
  OwnerMentionedDayAnalysisForDownloadSchema,
  ListHolderForDownloadSchema,
  ListTokenHolderForDownload,
  OwnerAccessAnalysis,
  OwnerBestPracticeAnalysis,
  OwnerSeoAnalysis,
  checkPermissionsSchema,
  checkPermissions,
  OwnerVotingSchema,
  OwnerVoting,
  OwnerMarketingAnalysisDownload,
  OwnerOfficialAnalysisDownload,
  OwnerScoreSystemDownload,
  OwnerProductLightHouseAnalysis,
  OwnerProductHeaderAnalysis,
  OwnerProjectRankingSchema,
  OwnerProjectRanking
}