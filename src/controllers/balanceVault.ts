import {
  NextFunction,
  Request,
  Response
} from "express"
import {
  getBalanceVault
} from "../services/balanceVault"
import {
  GLOBAL_MESSAGES
} from "../consts/globalMessages"
import {
  loggerErrorApi
} from '../middlewares/log'

const GetVault = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    address,
  } = req.params
  getBalanceVault(
    address,
  ).then((result) => {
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
  GetVault
}