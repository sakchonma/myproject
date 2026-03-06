import jwt from "jsonwebtoken"
// const jwt = require("jsonwebtoken")
import ProfileModel from "../models/profile"
import RefreshTokenModel from "../models/refreshtoken"
import { JWT_CONFIG } from "../consts/jwt"
import { ROLE } from "../consts/profile"
export default async function checkAuthorize(req, res, next) {
  try {
    req.user = {}
    if (req.headers.authorization) {
      const authHeader = req.headers.authorization
      const token = authHeader && authHeader.split(' ')[1]
      if (token == null) return res.status(401).json({ message: 'Unauthorized' })

      const secret = process.env.TOKEN_SECRET || ""

      const decoded = jwt.verify(token, secret)
      req.user = decoded

      const profile = await ProfileModel.findOne({ address: req.user.address })
      if (!profile) {
        return res.status(401).json({ message: 'Unauthorized' })
      }

      if (profile.banned) {
        return res
          .status(401)
          .json({
            message: 'Unauthorized'
          })
      }
      if (profile.role === ROLE[3]) {
        return res
          .status(401)
          .json({
            message: 'Unauthorized'
          })
      }
      req.user._id = profile._id
      req.user.role = profile.role
      req.user.address = profile.address
      req.user.ownsToken = async (token) => {
        const refreshTokens = await RefreshTokenModel.find({ profile: profile._id, token: req.cookies.refreshToken })
        return !!refreshTokens.find(x => x.token === token)
      }
      next()
    } else {
      next()
    }
  }
  catch {
    return res.status(401).json({ message: 'Unauthorized' })
  }
}