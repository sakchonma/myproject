import express from "express"
import {
  UploadFileToProfiles,
  UploadFileToS3,
  ChangeUrlNameSchema,
  ChangeUrlName,
  MigrateAllFileFolder,
  MigrateMediaTypeAndExtension,
} from "../controllers/fileManagement"

const router = express.Router()
router.post("/upload/:id", UploadFileToProfiles)
router.post("/upload-file/:id/:folder", UploadFileToS3)
router.post("/change-url-name", ChangeUrlNameSchema, ChangeUrlName)
router.post("/migrate-file-folder", MigrateAllFileFolder)
router.post("/migrate-media-extension", MigrateMediaTypeAndExtension)

export default router