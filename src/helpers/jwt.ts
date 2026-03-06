import jwt from "jsonwebtoken"
import {
  JWT_CONFIG
} from "../consts/jwt"
import crypto from "crypto"
import RefreshTokenSchema from "../models/refreshtoken"

const generateJwtToken = (address) => {
  // create a jwt token containing the profile id that expires in 15 minutes
  // @ts-ignore
  return jwt.sign(
    {
      address: address
    },
    process.env.TOKEN_SECRET,
    {
      expiresIn: JWT_CONFIG.REFRESH_EXPIRE,
      algorithm: JWT_CONFIG.ALGORITHM
    }
  )
}

const generateRefreshToken = (profileId, ipAddress) => {
  const dateTime = new Date().getTime()
  const expDate = new Date().getTime() + JWT_CONFIG.EXPIRE * 24 * 60 * 60 * 1000
  return new RefreshTokenSchema({
    profile: profileId,
    token: randomTokenString(),
    expires: expDate,
    createdByIp: ipAddress,
    created: dateTime
  })
}

const randomTokenString = () => {
  return crypto.randomBytes(40).toString('hex')
}

const setTokenCookie = (res, token) => {

  const cookieOptions = {
    httpOnly: true,
    expires: new Date(Date.now() + JWT_CONFIG.EXPIRE * 24 * 60 * 60 * 1000),
    // domain: "http://localhost:8080", // 'http://'
    // sameSite: 'lax'
    sameSite: 'none',
    path: '/',
    secure: true
  }
  res.cookie('refreshToken', token, cookieOptions)
}
const setTokenCookieAdmin = (res, token) => {

  const cookieOptions = {
    httpOnly: true,
    expires: new Date(Date.now() + JWT_CONFIG.EXPIRE * 24 * 60 * 60 * 1000),
    sameSite: 'none',
    path: '/',
    secure: true
  }
  res.cookie('refreshTokenAdmin', token, cookieOptions)
}

const generateJwtTokenForOpenApi = (userId) => {
  // create a jwt token containing the profile id that expires in 15 minutes
  // @ts-ignore
  return jwt.sign(
    {
      profile: userId,
      limitPerSecond: 10
    },
    process.env.OPENAPI_SECRET_KEY,
    {
      expiresIn: '1000y',
      algorithm: JWT_CONFIG.ALGORITHM
    }
  )
}

export {
  generateJwtToken,
  generateRefreshToken,
  setTokenCookie,
  setTokenCookieAdmin,
  generateJwtTokenForOpenApi
}