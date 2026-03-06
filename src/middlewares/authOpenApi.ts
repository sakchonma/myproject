import jwt from "jsonwebtoken"
import ProfileModel from "../models/profile"
import OpenApiKeyModel from "../models/openApiKey"
import FeatureModel from "../models/feature"
import { ROLE } from "../consts/profile"
import {
  promisify
} from "../helpers/redisClient"

const redis = require('redis')

const client = redis.createClient(
  {
    host: process.env.REDIS_HOST,
    port: parseInt(process.env.REDIS_PORT)
  })

async function isExceedLimit(key, limit) {
  try {
    const multi = client.multi();

    multi.get(key);

    multi.incr(key);

    const replies = await promisify(multi.exec).call(multi);

    const incrementedCount = parseInt(replies[1], 10);
    if (incrementedCount === 1) {
      // Set expiration time to 1 second
      client.expire(key, 1);
    }
    // Check if the incremented count exceeds the limit
    if (incrementedCount > limit) {
      return true;
    } else {
      return false;
    }
  } catch {
    return true
  }
}

const verifyJwtUpo = async (token: string) => {
  const secret = process.env.TOKEN_SECRET || ""
  try {
    const decoded: any = jwt.verify(token, secret)
    if (!decoded.address) {
      return false
    }
    const profile = await ProfileModel.findOne({ address: decoded.address }).lean()
    if (!profile || profile.banned || profile.role === ROLE[3]) {
      return false
    }
    let data = {
      ...decoded,
      role: profile.role,
      _id: profile._id,
      email: profile.email,
      name: profile.name
    }
    return data
  }
  catch {
    return false
  }
}
export default function authOpenApi(feature = "None") {
  return async function (req, res, next) {
    try {
      if (!req.headers.authorization) {
        return res.status(401).json({ message: 'Unauthorized' })
      }

      const authHeader = req.headers.authorization
      const token = authHeader && authHeader.split(' ')[1]
      if (token == null) return res.status(401).json({ message: 'Unauthorized' })

      //Check Upo jwt
      const verifiedUpo = await verifyJwtUpo(token)
      if (verifiedUpo) {
        req.user = verifiedUpo
        next()
      } else {
        const secret = process.env.OPENAPI_SECRET_KEY || ""

        const decoded: any = jwt.verify(token, secret)

        if (!decoded.profile) {
          return res
            .status(401)
            .json({
              message: 'Unauthorized'
            })
        }

        req.user = decoded

        const exceedLimit = await isExceedLimit(token, req.user.limitPerSecond)
        if (exceedLimit) {
          return res.status(429)
            .json({
              message: 'Rate limit exceeded'
            })
        }
        const profileDetail = await ProfileModel.findOne({
          _id: req.user.profile
        }).select({
          _id: 1,
          banned: 1,
          role: 1,
          address: 1
        }).lean()

        if (!profileDetail) {
          return res.status(401).json({ message: 'Unauthorized' })
        }
        if (profileDetail.banned) {
          return res
            .status(401)
            .json({
              message: 'Unauthorized'
            })
        }
        if (profileDetail.role === ROLE[3]) {
          return res
            .status(401)
            .json({
              message: 'Unauthorized'
            })
        }

        const foundFeature = await FeatureModel.findOne({
          name: feature
        }).select({ _id: 1 }).lean()

        if (!foundFeature) {
          return res.status(403).json({
            message: `This feature doesn't support.`
          })
        }

        const foundOpenApiKeyDetail = await OpenApiKeyModel.findOne({
          profile: req.user.profile,
          feature: foundFeature._id
        }).select({
          _id: 1,
          key: 1,
          expired: 1
        }).lean()

        if (!foundOpenApiKeyDetail) {
          return res.status(403).json({
            message: 'You don’t have permission to this Open API feature.'
          })
        }

        if (foundOpenApiKeyDetail.key !== token) {
          return res.status(403).json({
            message: `The key you entered is not valid. Please verify it and attempt again.`
          })
        }

        if (foundOpenApiKeyDetail.expired && new Date(foundOpenApiKeyDetail.expired) < new Date()) {
          return res.status(403).json({
            status: true,
            message: `This key is inactive due to expiration.`
          })
        }

        req.user._id = profileDetail._id
        req.user.role = profileDetail.role
        req.user.address = profileDetail.address
        req.user.openApiId = foundOpenApiKeyDetail._id
        req.user.featureId = foundFeature._id
        next()
      }
    }
    catch (error) {
      return res.status(401).json({ message: 'Unauthorized' })
    }
  }
}