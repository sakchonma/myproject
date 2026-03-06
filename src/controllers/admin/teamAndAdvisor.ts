import {
    NextFunction,
    Request,
    Response
  } from "express"
  import Joi from "joi"
  import validateRequest from "../../middlewares/validateRequest"
  import {
    listTeamAndAdvisor as listTeamAndAdvisorService,
    teamAndAdvisorSwap as teamAndAdvisorSwapService,
    approveTeamAndAdvisor as approveTeamAndAdvisorService
  } from "../../services/admin/teamAndAdvisor"
  import {
    GLOBAL_MESSAGES
  } from "../../consts/globalMessages"
  import {
    loggerErrorApi
  } from '../../middlewares/log'
  
  const ListTeamAndAdvisorSchema = (
    req: Request,
    res: Response,
    next: NextFunction
  ) => {
    const schema = Joi.object({
      projectTempId: Joi.string().required(),
      page: Joi.number().empty(""),
      sort: Joi.string().empty(""),
      limit: Joi.number().empty("")
    })
  
    validateRequest(req, next, schema)
  }
  
  const ListTeamAndAdvisor = async (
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
      page,
      sort,
      limit
    } = req.body
    listTeamAndAdvisorService({
      projectTempId,
      page,
      address,
      sort,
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

  const TeamAndAdvisorSwapSchema = (
    req: Request,
    res: Response,
    next: NextFunction
  ) => {
    const schema = Joi.object({
      listTeamAndAdvisor: Joi.array()
        .items({
          teamAndAdvisorId: Joi.string().required(),
          index: Joi.number()
            .integer()
            .min(0)
            .required(),
        })
        .strict()
    })
    validateRequest(req, next, schema)
  }
  
  const TeamAndAdvisorSwap = async (
    req: Request,
    res: Response,
    next: NextFunction
  ) => {
    const {
      listTeamAndAdvisor,
    } = req.body
    teamAndAdvisorSwapService({ listTeamAndAdvisor })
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

  const ApproveTeamAndAdvisorSchema = (
    req: Request,
    res: Response,
    next: NextFunction
  ) => {
    const schema = Joi.object({
      statusApprove: Joi.array().required(),
      arrayTeamAndAdvisorId: Joi.array().required(),
      text: Joi.string().empty(""),
    })
  
    validateRequest(req, next, schema)
  }
  
  const ApproveTeamAndAdvisor = async (
    req: Request,
    res: Response,
    next: NextFunction
  ) => {
    const {
      statusApprove,
      arrayTeamAndAdvisorId,
      text
    } = req.body
    approveTeamAndAdvisorService({
      statusApprove,
      arrayTeamAndAdvisorId,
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

  export {
    ListTeamAndAdvisorSchema,
    ListTeamAndAdvisor,
    TeamAndAdvisorSwapSchema,
    TeamAndAdvisorSwap,
    ApproveTeamAndAdvisorSchema,
    ApproveTeamAndAdvisor
  }