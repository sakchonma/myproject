import jwt from "express-jwt"
import ProfileModel from "../models/profile"
import RefreshTokenModel from "../models/refreshtoken"
import { JWT_CONFIG } from "../consts/jwt"
import { ROLE, ADMIN_ROLE } from "../consts/profile"
export default () => {
  const secret = process.env.TOKEN_SECRET || ""
  return [
    jwt({
      secret,
      algorithms: [JWT_CONFIG.ALGORITHM]
    }),
    async (req, res, next) => {

      if (!req.user) {
        return res
          .status(401)
          .json({
            message: 'Unauthorized'
          })
      }

      const address = req.user.address
      if (!address) {
        return res
          .status(401)
          .json({
            message: 'Unauthorized'
          })
      }

      const profile = await ProfileModel.findOne({ address: address }).select({
        _id: 1,
        role: 1,
        banned: 1
      }).lean()

      if (!profile) {
        return res
          .status(401)
          .json({
            message: 'Unauthorized'
          })
      }
      if (!profile || !ADMIN_ROLE.includes(profile.role)) {
        return res
          .status(401)
          .json({
            message: 'Unauthorized'
          })
      }
      if (!profile || profile.banned) {
        return res
          .status(401)
          .json({
            message: 'Unauthorized'
          })
      }
      req.user.role = profile.role
      req.user._id = profile._id
      req.user.ownsToken = async (token) => {
        const refreshTokens = await RefreshTokenModel.find({ profile: profile._id, token: req.cookies.refreshTokenAdmin })
        return !!refreshTokens.find(x => x.token === token)
      }
      next()
    }
  ]
}