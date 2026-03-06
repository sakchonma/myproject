import {
  NextFunction,
  Request,
  Response
} from "express"
import Joi from "joi"
import validateRequest from "../../middlewares/validateRequest"
import {
  dailyListProject as dailyListProjectService,
  hotListProject as hotListProjectService,
  gainerListProject as gainerListProjectService,
  roiListProject as roiListProjectService,
  heatmapListProject as heatmapListProjectService,
  recentListProject as recentListProjectService,
  listProject as listProjectService,
  infoProject as infoProjectService,
  keyMetricsProject as keyMetricsProjectService,
  priceRangeProject as priceRangeProjectService,
  tvlProject as tvlProjectService,
  metricsProject as metricsProjectService,
  vestingScheduleProject as vestingScheduleProjectService,
  vestingProject as vestingProjectService,
  securityProject as securityProjectService,
  publicSalesProject as publicSalesProjectService,
  fundraisingProject as fundraisingProjectService,
  tokenUnlocksProject as tokenUnlocksProjectService,
  tokenUnlocksPastProject as tokenUnlocksPastProjectService
} from "../../services/upoTracker/project"
import {
  GLOBAL_MESSAGES
} from "../../consts/globalMessages"
import {
  loggerErrorApi
} from '../../middlewares/log'

const roiListProjectSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    listing_date_month: Joi.number().required().allow(null),
    listing_date_year: Joi.number().required().allow(null),
  })

  validateRequest(req, next, schema)
}
const heatmapListProjectSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    listing_date_month: Joi.number().required().allow(null),
    listing_date_year: Joi.number().required().allow(null),
  })

  validateRequest(req, next, schema)
}
const dailyListProject = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  dailyListProjectService({}).then((result) => {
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
const hotListProject = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    period
  } = req.params
  hotListProjectService({}).then((result) => {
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
const gainerListProject = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    period
  } = req.params
  gainerListProjectService({ period }).then((result) => {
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
const roiListProject = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    listing_date_month,
    listing_date_year
  } = req.body
  roiListProjectService({
    listing_date_year,
    listing_date_month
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
const heatmapListProject = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    listing_date_month,
    listing_date_year
  } = req.body
  heatmapListProjectService({
    listing_date_year,
    listing_date_month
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
const recentListProject = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  recentListProjectService({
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
const listProjectSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    sort: Joi.string().optional().allow(null),
    search: Joi.string().optional().allow(null).allow(''),
    page: Joi.number().required(),
    limit: Joi.number().required(),
  })

  validateRequest(req, next, schema)
}
const listProject = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    sort,
    search,
    page,
    limit
  } = req.body
  listProjectService({
    sort,
    search,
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
const infoProject = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    projectslug
  } = req.params
  infoProjectService({ projectslug }).then((result) => {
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
const keyMetricsProject = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    projectslug
  } = req.params
  keyMetricsProjectService({ projectslug }).then((result) => {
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
const priceRangeProject = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    projectslug
  } = req.params
  priceRangeProjectService({ projectslug }).then((result) => {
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
const tvlProject = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    projectslug
  } = req.params
  tvlProjectService({ projectslug }).then((result) => {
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
const metricsProject = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    projectslug
  } = req.params
  metricsProjectService({ projectslug }).then((result) => {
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

const vestingScheduleProject = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    projectslug
  } = req.params
  vestingScheduleProjectService({ projectslug }).then((result) => {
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

const vestingProject = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    projectslug
  } = req.params
  vestingProjectService({ projectslug }).then((result) => {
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

const securityProject = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    projectslug
  } = req.params
  securityProjectService({ projectslug }).then((result) => {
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

const publicSalesProject = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    projectslug
  } = req.params
  publicSalesProjectService({ projectslug }).then((result) => {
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

const fundraisingProject = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    projectslug
  } = req.params
  fundraisingProjectService({ projectslug }).then((result) => {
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

const tokenUnlocksProject = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    projectslug
  } = req.params
  tokenUnlocksProjectService({ ...req.body.data }).then((result) => {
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

const tokenUnlocksPast = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  tokenUnlocksPastProjectService({ ...req.body.data }).then((result) => {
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
  roiListProjectSchema,
  dailyListProject,
  hotListProject,
  gainerListProject,
  roiListProject,
  heatmapListProjectSchema,
  heatmapListProject,
  recentListProject,
  listProjectSchema,
  listProject,
  infoProject,
  keyMetricsProject,
  priceRangeProject,
  tvlProject,
  metricsProject,
  vestingScheduleProject,
  vestingProject,
  securityProject,
  publicSalesProject,
  fundraisingProject,
  tokenUnlocksProject,
  tokenUnlocksPast
}