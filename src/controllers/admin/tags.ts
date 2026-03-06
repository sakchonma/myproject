import {
  NextFunction,
  Request,
  Response
} from "express"
import Joi from "joi"
import validateRequest from "../../middlewares/validateRequest"
import {GLOBAL_MESSAGES} from "../../consts/globalMessages"
import {loggerErrorApi} from "../../middlewares/log"
import {
  createTag as createTagService,
  updateTag as updateTagService,
  getListDataTag as getListDataTagService,
  deleteTag as deleteTagService,
} from "../../services/admin/tags"

const TagCreateSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    name: Joi.string()
      .trim()
      .min(2)
      .max(100)
      .required()
  })
  validateRequest(req, next, schema)
}

const TagCreate = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    name
  } = req.body
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  createTagService({name, address})
    .then((result) => {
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

const TagUpdateSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    tag: Joi.string().required(),
    name: Joi.string()
      .trim()
      .min(2)
      .max(100)
      .required(),
    active: Joi.boolean().strict()
  })
  validateRequest(req, next, schema)
}

const TagUpdate = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  updateTagService({...req.body})
    .then((result) => {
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

const TagListSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    page: Joi.number().required(),
    sort: Joi.string().empty(""),
    limit: Joi.number().required(),
    active: Joi.boolean().empty("").allow(null),
    name: Joi.string().empty(""),
  })
  validateRequest(req, next, schema)
}

const GetListTag = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  getListDataTagService({...req.body})
    .then((result) => {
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

const DeleteTag = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const tag = req.params.tag
  deleteTagService({tag}).then((result) => {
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
  TagCreateSchema,
  TagCreate,
  TagUpdateSchema,
  TagUpdate,
  TagListSchema,
  GetListTag,
  DeleteTag
}