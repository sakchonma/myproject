import {
  NextFunction,
  Request,
  Response
} from "express"
import Joi from "joi"
import { GLOBAL_MESSAGES } from "../../../consts/globalMessages"
import { loggerErrorApi } from "../../../middlewares/log"
import validateRequest from "../../../middlewares/validateRequest"
import { 
  createSeoMetaTag as createSeoMetaTagService,
  updateSeoMetaTag as updateSeoMetaTagService,
  listSeoMetaTag as listSeoMetaTagService,
  deleteSeoMetaTag as deleteSeoMetaTagService,
  detailSeoMetaTag as detailSeoMetaTagService,
  generatePageAndSeoMetaTag as generatePageAndSeoMetaTagService
} from "../../../services/admin/seo/seoMetaTag"

const CreateSeoMetaTagSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    pageId: Joi.string().required(),
    titleTag: Joi.string().required(),
    metaDescription: Joi.string().required(),
    keyword: Joi.string().required(),
    metaRobots: Joi.string().required(),
    altImage: Joi.string().empty(""),
  })
  validateRequest(req, next, schema)
}

const CreateSeoMetaTag = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    pageId,
    titleTag,
    metaDescription,
    keyword,
    metaRobots,
    altImage
  } = req.body

  createSeoMetaTagService({
    pageId,
    titleTag,
    metaDescription,
    keyword,
    metaRobots,
    altImage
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

const UpdateSeoMetaTagSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    metaTagId: Joi.string().required(),
    titleTag: Joi.string(),
    metaDescription: Joi.string(),
    keyword: Joi.string(),
    metaRobots: Joi.string().required(),
    altImage: Joi.string().empty(""),
  })
  validateRequest(req, next, schema)
}

const UpdateSeoMetaTag = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    metaTagId,
    titleTag,
    metaDescription,
    keyword,
    metaRobots,
    altImage
  } = req.body

  updateSeoMetaTagService({
    metaTagId,
    titleTag,
    metaDescription,
    keyword,
    metaRobots,
    altImage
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

const ListSeoMetaTagSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    search: Joi.string().empty(""),
    page: Joi.number().empty(""),
    sort: Joi.string().required(),
    limit: Joi.number().required(),
  })

  validateRequest(req, next, schema)
}

const ListSeoMetaTag = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  const {
    search,
    page,
    limit,
    sort,
  } = req.body
  listSeoMetaTagService({
    search,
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

const DeleteSeoMetaTagSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    metaTagId: Joi.string().required(),
  })

  validateRequest(req, next, schema)
}

const DeleteSeoMetaTag = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    metaTagId
  } = req.body
  deleteSeoMetaTagService({
    metaTagId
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

const DetailSeoMetaTagSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    metaTagId: Joi.string().required(),
  })

  validateRequest(req, next, schema)
}

const DetailSeoMetaTag = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    metaTagId
  } = req.body
  detailSeoMetaTagService({
    metaTagId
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

const GeneratePageAndSeoMetaTagSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    topic: Joi.string().required(),
  })

  validateRequest(req, next, schema)
}

const GeneratePageAndSeoMetaTag = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    topic
  } = req.body
  generatePageAndSeoMetaTagService({
    topic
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
  CreateSeoMetaTagSchema,
  CreateSeoMetaTag,
  UpdateSeoMetaTagSchema,
  UpdateSeoMetaTag,
  ListSeoMetaTagSchema,
  ListSeoMetaTag,
  DeleteSeoMetaTagSchema,
  DeleteSeoMetaTag,
  DetailSeoMetaTagSchema,
  DetailSeoMetaTag,
  GeneratePageAndSeoMetaTagSchema,
  GeneratePageAndSeoMetaTag
}