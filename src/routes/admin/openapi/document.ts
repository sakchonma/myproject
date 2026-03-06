import express from "express"
import {
  CreateDocument,
  CreateDocumentSchema,
  UpdateDocument,
  UpdateDocumentSchema,
  DeleteDocument,
  CreateMainTopicSchema,
  CreateMainTopic,
  UpdateMainTopicSchema,
  UpdateMainTopic,
  DeleteMainTopic,
  CreateTopicSchema,
  CreateTopic,
  UpdateTopicSchema,
  UpdateTopic,
  DeleteTopic,
  CreateContentSchema,
  CreateContent,
  UpdateContentSchema,
  UpdateContent,
  UpdateDocumentActiveSchema,
  UpdateDocumentActive,
  UpdateMainTopicActiveSchema,
  UpdateMainTopicActive,
  UpdateTopicActiveSchema,
  UpdateTopicActive,
  ListDocument,
  DetailDocumentTopic,
  CreateSubTopicSchema,
  CreateSubTopic,
  UpdateSubTopicSchema,
  UpdateSubTopic
} from "../../../controllers/admin/openapi/document"
import authorizeAdmin from "../../../middlewares/authorizeAdmin"

const router = express.Router()

router.post("/create", authorizeAdmin(), CreateDocumentSchema, CreateDocument)
router.put("/update", authorizeAdmin(), UpdateDocumentSchema, UpdateDocument)
router.delete("/delete/:documentId", authorizeAdmin(), DeleteDocument)
router.post("/maintopic/create", authorizeAdmin(), CreateMainTopicSchema, CreateMainTopic)
router.put("/maintopic/update", authorizeAdmin(), UpdateMainTopicSchema, UpdateMainTopic)
router.delete("/maintopic/delete/:mainTopicId", authorizeAdmin(), DeleteMainTopic)
router.post("/maintopic/topic/create", authorizeAdmin(), CreateTopicSchema, CreateTopic)
router.put("/maintopic/topic/update", authorizeAdmin(), UpdateTopicSchema, UpdateTopic)
router.delete("/maintopic/topic/delete/:topicId", authorizeAdmin(), DeleteTopic)
router.post("/maintopic/topic/content/create", authorizeAdmin(), CreateContentSchema, CreateContent)
router.put("/maintopic/topic/content/update", authorizeAdmin(), UpdateContentSchema, UpdateContent)
router.put("/active", authorizeAdmin(), UpdateDocumentActiveSchema, UpdateDocumentActive)
router.put("/maintopic/active", authorizeAdmin(), UpdateMainTopicActiveSchema, UpdateMainTopicActive)
router.put("/maintopic/topic/active", authorizeAdmin(), UpdateTopicActiveSchema, UpdateTopicActive)
router.get("/list/:featureName", authorizeAdmin(), ListDocument)
router.get("/topic/detail/:topicId", authorizeAdmin(), DetailDocumentTopic)
router.post("/maintopic/topic/subtopic/create", authorizeAdmin(), CreateSubTopicSchema, CreateSubTopic)
router.put("/maintopic/topic/subtopic/update", authorizeAdmin(), UpdateSubTopicSchema, UpdateSubTopic)

export default router