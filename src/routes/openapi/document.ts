import express from "express"
import {
  DetailDocumentTopic,
  ListDocument
} from "../../controllers/openapi/document"

const router = express.Router()

router.get("/list/:featureName", ListDocument)
router.get("/:ref", DetailDocumentTopic)

export default router