import {
  NextFunction,
  Request,
  Response
} from "express"
import Joi from "joi"
import validateRequest from "../../middlewares/validateRequest"
import {
  listInvestorProject as listInvestorProjectService,
  detailInvestorProject as detailInvestorProjectService,
} from "../../services/investor/investorProject"
import {
  GLOBAL_MESSAGES
} from "../../consts/globalMessages"
import {
  loggerErrorApi
} from '../../middlewares/log'

const ListInvestorProjectSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    sort: Joi.string().empty(""),
    page: Joi.number().required(),
    limit: Joi.number().required(),
    projectName: Joi.string().empty(""),
    ownerApprove: Joi.boolean().allow(null),
  })

  validateRequest(req, next, schema)
}

const ListInvestorProject = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  const {
    sort,
    page,
    limit,
    projectName,
    ownerApprove,
  } = req.body
  listInvestorProjectService({
    address,
    sort,
    page,
    limit,
    projectName,
    ownerApprove,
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

const DetailInvestorProject = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const investorInfoId = req.params.id
  const {
    user
  }: any = req
  const userId = user._id ? user._id : null
  detailInvestorProjectService({
    userId,
    investorInfoId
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
  ListInvestorProjectSchema,
  ListInvestorProject,
  DetailInvestorProject
}