import {
  NextFunction,
  Request,
  Response
} from "express"
import Joi from "joi"
import validateRequest from "../../middlewares/validateRequest"
import {
  listIcoTeamAndAdvisor as listIcoTeamAndAdvisorService,
} from "../../services/ico/icoTeamAndAdvisor"
import {
  GLOBAL_MESSAGES
} from "../../consts/globalMessages"
import {
  loggerErrorApi
} from '../../middlewares/log'

const ListIcoTeamAndAdvisorSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    icoId: Joi.string().required(),
    page: Joi.number().empty(""),
    sort: Joi.string().empty(""),
    limit: Joi.number().empty("")
  })

  validateRequest(req, next, schema)
}

const ListIcoTeamAndAdvisor = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    icoId,
    page,
    sort,
    limit,
  } = req.body
  listIcoTeamAndAdvisorService({
    icoId,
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

export {
  ListIcoTeamAndAdvisorSchema,
  ListIcoTeamAndAdvisor,
}