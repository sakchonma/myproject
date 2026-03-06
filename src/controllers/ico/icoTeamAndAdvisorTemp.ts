import {
  NextFunction,
  Request,
  Response
} from "express"
import Joi from "joi"
import validateRequest from "../../middlewares/validateRequest"
import {
  createIcoTeamAndAdvisorTemp as createIcoTeamAndAdvisorTempService,
  updateIcoTeamAndAdvisorTemp as updateIcoTeamAndAdvisorTempService,
  deleteIcoTeamAndAdvisorTemp as deleteIcoTeamAndAdvisorTempService,
  detailIcoTeamAndAdvisorTemp as detailIcoTeamAndAdvisorTempService,
  listIcoTeamAndAdvisorTemp as listIcoTeamAndAdvisorTempService,
  updateStatusIcoTeamAndAdvisorTemp as updateStatusIcoTeamAndAdvisorTempService,
} from "../../services/ico/icoTeamAndAdvisorTemp"
import {
  GLOBAL_MESSAGES
} from "../../consts/globalMessages"
import {
  loggerErrorApi
} from '../../middlewares/log'

const CreateIcoTeamAndAdvisorTempSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    icoTempId: Joi.string().required(),
    name: Joi.string().required(),
    profileImg: Joi.string().required(),
    position: Joi.string().required(),
    contacts: Joi.array().items(
      Joi.object().keys({
        socialType: Joi.string().required(),
        url: Joi.string().required()
      })
    ).min(1).required(),
    statusApprove: Joi.string().required(),
    index: Joi.number().required(),
  })
  validateRequest(req, next, schema)
}

const CreateIcoTeamAndAdvisorTemp = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    icoTempId,
    name,
    profileImg,
    position,
    contacts,
    statusApprove,
    index
  } = req.body
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  const ipAddress = req.ip
  createIcoTeamAndAdvisorTempService({
    address,
    icoTempId,
    name,
    profileImg,
    position,
    contacts,
    statusApprove,
    index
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

const UpdateIcoTeamAndAdvisorTempSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    icoTempTeamAndAdvisorId: Joi.string().required(),
    name: Joi.string().required(),
    profileImg: Joi.string().required(),
    position: Joi.string().required(),
    contacts: Joi.array().items(
      Joi.object().keys({
        socialType: Joi.string().required(),
        url: Joi.string().required()
      })
    ).min(1).required(),
    statusApprove: Joi.string().required(),
    index: Joi.number().required(),
  })

  validateRequest(req, next, schema)
}

const UpdateIcoTeamAndAdvisorTemp = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    icoTempTeamAndAdvisorId,
    name,
    profileImg,
    position,
    contacts,
    statusApprove,
    index,
  } = req.body
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  const ipAddress = req.ip
  updateIcoTeamAndAdvisorTempService({
    address,
    icoTempTeamAndAdvisorId,
    name,
    profileImg,
    position,
    contacts,
    statusApprove,
    index,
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

const DeleteIcoTeamAndAdvisorTempSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    icoTempTeamAndAdvisorId: Joi.string().required(),
  })

  validateRequest(req, next, schema)
}

const DeleteIcoTeamAndAdvisorTemp = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    icoTempTeamAndAdvisorId
  } = req.body
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  const ipAddress = req.ip
  deleteIcoTeamAndAdvisorTempService({
    address,
    icoTempTeamAndAdvisorId,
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

const DetailIcoTeamAndAdvisorTempSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    icoTempTeamAndAdvisorId: Joi.string().required(),
  })

  validateRequest(req, next, schema)
}

const DetailIcoTeamAndAdvisorTemp = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    icoTempTeamAndAdvisorId
  } = req.body
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  const ipAddress = req.ip
  detailIcoTeamAndAdvisorTempService({
    address,
    icoTempTeamAndAdvisorId,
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

const ListIcoTeamAndAdvisorTempSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    icoTempId: Joi.string().required(),
    page: Joi.number().empty(""),
    sort: Joi.string().empty(""),
    limit: Joi.number().empty("")
  })

  validateRequest(req, next, schema)
}

const ListIcoTeamAndAdvisorTemp = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    icoTempId,
    page,
    sort,
    limit,
  } = req.body
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  const ipAddress = req.ip
  listIcoTeamAndAdvisorTempService({
    address,
    icoTempId,
    page,
    sort,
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

const UpdateStatusIcoTeamAndAdvisorTempSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    arrayIcoTeamAndAdvisorId: Joi.array().required(),
    statusApprove: Joi.array().required(),
  })

  validateRequest(req, next, schema)
}

const UpdateStatusIcoTeamAndAdvisorTemp = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    arrayIcoTeamAndAdvisorId,
    statusApprove
  } = req.body
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  const ipAddress = req.ip
  updateStatusIcoTeamAndAdvisorTempService({
    address,
    arrayIcoTeamAndAdvisorId,
    statusApprove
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
  CreateIcoTeamAndAdvisorTempSchema,
  CreateIcoTeamAndAdvisorTemp,
  UpdateIcoTeamAndAdvisorTempSchema,
  UpdateIcoTeamAndAdvisorTemp,
  DeleteIcoTeamAndAdvisorTempSchema,
  DeleteIcoTeamAndAdvisorTemp,
  DetailIcoTeamAndAdvisorTempSchema,
  DetailIcoTeamAndAdvisorTemp,
  ListIcoTeamAndAdvisorTempSchema,
  ListIcoTeamAndAdvisorTemp,
  UpdateStatusIcoTeamAndAdvisorTempSchema,
  UpdateStatusIcoTeamAndAdvisorTemp
}