import express from "express"
import {
  UploadFileToS3
} from "../../controllers/fileManagement"
import authorizeAdmin from "../../middlewares/authorizeAdmin"
import {
  GetFileFromS3,
  GetFileFromS3Pagination,
  GetFileFromS3PaginationSchema,
  GetFolderSchema,
  GetFolder,
  GetMediaSchema,
  GetMedia
} from "../../controllers/admin/filemanagement"

const router = express.Router()
router.post("/upload-file/:id/:folder", UploadFileToS3)
router.get("/list/update/:folder", authorizeAdmin(), GetFileFromS3)
router.post("/list/upload", authorizeAdmin(), GetFileFromS3PaginationSchema, GetFileFromS3Pagination)
router.post("/folder/list", authorizeAdmin(), GetFolderSchema, GetFolder)
router.post("/list", authorizeAdmin(), GetMediaSchema, GetMedia)

export default router