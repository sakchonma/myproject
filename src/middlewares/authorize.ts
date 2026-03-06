import jwt from "express-jwt"
import ProfileModel from "../models/profile"
import RefreshTokenModel from "../models/refreshtoken"
import { JWT_CONFIG } from "../consts/jwt"
import { ROLE } from "../consts/profile"
export default () => {
  const secret = process.env.TOKEN_SECRET || ""
  return [
    jwt({
      secret,
      algorithms: [JWT_CONFIG.ALGORITHM]
    }),
    async (req, res, next) => {
      if (req.user) {
        const address = req.user.address

        if (address) {
          const profile = await ProfileModel.findOne({ address: address }).lean()
          if (profile) {
            if (!profile || profile.banned) {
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
            req.user.role = profile.role
            req.user._id = profile._id
            req.user.email = profile.email
            req.user.name = profile.name
            req.user.ownsToken = async (token) => {
              const refreshTokens = await RefreshTokenModel.find({ profile: profile._id, token: req.cookies.refreshToken })
              return !!refreshTokens.find(x => x.token === token)
            }
            next()
          } else {
            return res
              .status(401)
              .json({
                message: 'Unauthorized'
              })
          }
        } else {
          return res
            .status(401)
            .json({
              message: 'Unauthorized'
            })
        }
      } else {
        return res
          .status(401)
          .json({
            message: 'Unauthorized'
          })
      }
    }
  ]
}