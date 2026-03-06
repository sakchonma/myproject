import express from "express"
import {
  AuthSchema,
  ProfileListSchema,
  Auth,
  RefreshToken,
  ProfileList,
  Logout
} from "../../controllers/admin/profile"
import authorizeAdmin from "../../middlewares/authorizeAdmin"

const router = express.Router()
router.post("/auth", AuthSchema, Auth)
router.post("/refresh-token", RefreshToken)
router.post("/list", authorizeAdmin(), ProfileListSchema, ProfileList)
router.put("/logout", Logout)

export default router