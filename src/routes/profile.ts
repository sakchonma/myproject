import express from "express"
import rateLimit from 'express-rate-limit'
import {
  CreateProfileSchema,
  CreateProfile,
  VerifyJudgesSchema,
  VerifyJudges,
  AuthSchema,
  Auth,
  SendCodeEmailSchema,
  SendCodeEmail,
  RefreshToken,
  DetailProfile,
  DeleteProfile,
  DeleteProfileSchema,
  SendCodeEmailJudges,
  UpdateProfileJudges,
  UpdateProfileJudgesSchema,
  tests,
  AddUserContract,
  RevokeTokenSchema,
  RevokeToken,
  FilterAddressByEmailSchema,
  FilterAddressByEmail,
  Logout,
  UpdateProfileSchema,
  UpdateProfile,
  AvatarList
} from "../controllers/profile"
import authorize from "../middlewares/authorize"
import { DELAY_SEND_MAIL } from "../consts/profile"
const router = express.Router()
const createAccountLimiter = rateLimit({
  windowMs: 2000, // 2 second
  max: 1, // Limit each IP to 1 create account requests per `window` (here, per 2 second)
  message:
    'Too many accounts created from this IP, please try again after few seconds.',
  standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
  legacyHeaders: false, // Disable the `X-RateLimit-*` headers
})

const sendMailLimiter = rateLimit({
  windowMs: 3000, // 1 second
  max: 1, // Limit each IP to 1 send mail requests per `window` (here, per 3 second)
  message:
    'Too many send code from this IP, please try again after few seconds.',
  standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
  legacyHeaders: false, // Disable the `X-RateLimit-*` headers
})

router.post("/create", createAccountLimiter, CreateProfileSchema, CreateProfile)
router.post("/auth", AuthSchema, Auth)
router.put("/logout", Logout)
router.post("/sendcode", sendMailLimiter, SendCodeEmailSchema, SendCodeEmail)
router.post("/verifyjudges", authorize(), VerifyJudgesSchema, VerifyJudges)
router.post("/refresh-token", RefreshToken)
router.get("/detail/:address", authorize(), DetailProfile)
router.delete("/delete", authorize(), DeleteProfileSchema, DeleteProfile)
router.post("/sendcode/judges", authorize(), SendCodeEmailSchema, SendCodeEmailJudges)
router.put("/update-judges", authorize(), UpdateProfileJudgesSchema, UpdateProfileJudges)
router.get("/test", authorize(), tests)
router.post("/revoke-token", authorize(), RevokeTokenSchema, RevokeToken)
router.get("/addUserContract", AddUserContract)
router.post("/filter/address/", authorize(), FilterAddressByEmailSchema, FilterAddressByEmail)
router.post("/update", authorize(), UpdateProfileSchema, UpdateProfile)
router.get("/listavatar", authorize(), AvatarList)

export default router