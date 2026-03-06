import express from "express"
import {
  RegisterOpenApiSchema,
  RegisterOpenApi,
  SendMailVerifyCodeOpenApi,
  DetailRegisterKeySchema,
  DetailRegisterKey,
  RegenerateKeySchema,
  RegenerateKey,
  SendMailVerifyCodeRegenerateOpenApi,
  GetFeatures,
  GenerateKeySchema,
  GenerateKey,
  UpdateKeySchema,
  UpdateKey
} from "../../controllers/openapi/register"
import authorize from "../../middlewares/authorize"

const router = express.Router()

router.post("/register", authorize(), RegisterOpenApiSchema, RegisterOpenApi)
router.post("/sendemail/verify/code", authorize(), SendMailVerifyCodeOpenApi)
router.post("/key/detail", authorize(), DetailRegisterKeySchema, DetailRegisterKey)
router.post("/key/regenerate", authorize(), RegenerateKeySchema, RegenerateKey)
router.post("/sendemail/verify/code/regenerate", authorize(), SendMailVerifyCodeRegenerateOpenApi)
router.get("/feature", authorize(), GetFeatures)
router.post("/key/generate", authorize(), GenerateKeySchema, GenerateKey)
router.put("/key/update", authorize(), UpdateKeySchema, UpdateKey)

export default router