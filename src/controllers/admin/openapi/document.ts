import {
  NextFunction,
  Request,
  Response
} from "express"
import Joi from "joi"
import validateRequest from "../../../middlewares/validateRequest"
import {
  createDocument as createDocumentService,
  updateDocument as updateDocumentService,
  deleteDocument as deleteDocumentService,
  createMainTopic as createMainTopicService,
  updateMainTopic as updateMainTopicService,
  deleteMainTopic as deleteMainTopicService,
  createTopic as createTopicService,
  updateTopic as updateTopicService,
  deleteTopic as deleteTopicService,
  createContent as createContentService,
  updateContent as updateContentService,
  updateDocumentActive as updateDocumentActiveService,
  updateMainTopicActive as updateMainTopicActiveService,
  updateTopicActive as updateTopicActiveService,
  listDocument as listDocumentService,
  detailDocumentTopic as detailDocumentTopicService,
  createSubTopic as createSubTopicService,
  updateSubTopic as updateSubTopicService
} from "../../../services/admin/openapi/document"
import {
  GLOBAL_MESSAGES
} from "../../../consts/globalMessages"
import {
  loggerErrorApi
} from '../../../middlewares/log'

const CreateDocumentSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    name: Joi.string().trim().max(30).required(),
    feature: Joi.string().required(),
    index: Joi.number().required()
  })

  validateRequest(req, next, schema)
}

const CreateDocument = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const {
    name,
    feature,
    index
  } = req.body
  const userId = user._id
  createDocumentService({
    userId,
    name,
    feature,
    index
  }).then((result) => {
    if (result) {
      return res
        .status(200)
        .json({
          status: true,
          ...result,
        })
    } else {
      return res
        .status(200)
        .json({
          status: false,
          message: GLOBAL_MESSAGES.TRY_AGAIN
        })
    }
  })
    .catch((error: any) => {
      loggerErrorApi(res, 200, error)
      return res.status(200)
        .json({
          status: false,
          message: error
        })
    })
}

const UpdateDocumentSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    documentId: Joi.string().required(),
    name: Joi.string().trim().max(30).required(),
    index: Joi.number().required()
  })

  validateRequest(req, next, schema)
}

const UpdateDocument = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const {
    documentId,
    name,
    index
  } = req.body
  const userId = user._id
  updateDocumentService({
    userId,
    documentId,
    name,
    index
  }).then((result) => {
    if (result) {
      return res
        .status(200)
        .json({
          status: true,
          ...result,
        })
    } else {
      return res
        .status(200)
        .json({
          status: false,
          message: GLOBAL_MESSAGES.TRY_AGAIN
        })
    }
  })
    .catch((error: any) => {
      loggerErrorApi(res, 200, error)
      return res.status(200)
        .json({
          status: false,
          message: error
        })
    })
}

const DeleteDocument = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const documentId = req.params.documentId
  deleteDocumentService({
    documentId,
  }).then((result) => {
    if (result) {
      return res
        .status(200)
        .json({
          status: true,
          ...result,
        })
    } else {
      return res
        .status(200)
        .json({
          status: false,
          message: GLOBAL_MESSAGES.TRY_AGAIN
        })
    }
  })
    .catch((error: any) => {
      loggerErrorApi(res, 200, error)
      return res.status(200)
        .json({
          status: false,
          message: error
        })
    })
}

const CreateMainTopicSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    documentId: Joi.string().required(),
    name: Joi.string().trim().max(100).required(),
    index: Joi.number().required()
  })

  validateRequest(req, next, schema)
}

const CreateMainTopic = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const {
    documentId,
    name,
    index
  } = req.body
  const userId = user._id ? user._id : ""
  createMainTopicService({
    userId,
    documentId,
    name,
    index
  }).then((result) => {
    if (result) {
      return res
        .status(200)
        .json({
          status: true,
          ...result,
        })
    } else {
      return res
        .status(200)
        .json({
          status: false,
          message: GLOBAL_MESSAGES.TRY_AGAIN
        })
    }
  })
    .catch((error: any) => {
      loggerErrorApi(res, 200, error)
      return res.status(200)
        .json({
          status: false,
          message: error
        })
    })
}

const UpdateMainTopicSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    mainTopicId: Joi.string().required(),
    name: Joi.string().trim().max(30).required(),
    index: Joi.number().required()
  })

  validateRequest(req, next, schema)
}

const UpdateMainTopic = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const {
    mainTopicId,
    name,
    index
  } = req.body
  const userId = user._id ? user._id : ""
  updateMainTopicService({
    userId,
    mainTopicId,
    name,
    index
  }).then((result) => {
    if (result) {
      return res
        .status(200)
        .json({
          status: true,
          ...result,
        })
    } else {
      return res
        .status(200)
        .json({
          status: false,
          message: GLOBAL_MESSAGES.TRY_AGAIN
        })
    }
  })
    .catch((error: any) => {
      loggerErrorApi(res, 200, error)
      return res.status(200)
        .json({
          status: false,
          message: error
        })
    })
}

const DeleteMainTopic = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const mainTopicId = req.params.mainTopicId
  deleteMainTopicService({
    mainTopicId,
  }).then((result) => {
    if (result) {
      return res
        .status(200)
        .json({
          status: true,
          ...result,
        })
    } else {
      return res
        .status(200)
        .json({
          status: false,
          message: GLOBAL_MESSAGES.TRY_AGAIN
        })
    }
  })
    .catch((error: any) => {
      loggerErrorApi(res, 200, error)
      return res.status(200)
        .json({
          status: false,
          message: error
        })
    })
}

const CreateTopicSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    mainTopicId: Joi.string().required(),
    title: Joi.string().trim().max(30).required(),
    description: Joi.string().empty("").allow(null),
    method: Joi.string().allow(null),
    index: Joi.number().required()
  })

  validateRequest(req, next, schema)
}

const CreateTopic = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const {
    mainTopicId,
    title,
    description,
    method,
    index
  } = req.body
  const userId = user._id
  createTopicService({
    userId,
    mainTopicId,
    title,
    description,
    method,
    index
  }).then((result) => {
    if (result) {
      return res
        .status(200)
        .json({
          status: true,
          ...result,
        })
    } else {
      return res
        .status(200)
        .json({
          status: false,
          message: GLOBAL_MESSAGES.TRY_AGAIN
        })
    }
  })
    .catch((error: any) => {
      loggerErrorApi(res, 200, error)
      return res.status(200)
        .json({
          status: false,
          message: error
        })
    })
}

const UpdateTopicSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    topicId: Joi.string().required().allow("").allow(null),
    title: Joi.string().trim().max(30).required(),
    description: Joi.string().empty("").allow(null),
    method: Joi.string().allow(null),
    index: Joi.number().required()
  })

  validateRequest(req, next, schema)
}

const UpdateTopic = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const {
    topicId,
    title,
    description,
    method,
    index
  } = req.body
  const userId = user._id ? user._id : ""
  updateTopicService({
    userId,
    topicId,
    title,
    description,
    method,
    index
  }).then((result) => {
    if (result) {
      return res
        .status(200)
        .json({
          status: true,
          ...result,
        })
    } else {
      return res
        .status(200)
        .json({
          status: false,
          message: GLOBAL_MESSAGES.TRY_AGAIN
        })
    }
  })
    .catch((error: any) => {
      loggerErrorApi(res, 200, error)
      return res.status(200)
        .json({
          status: false,
          message: error
        })
    })
}

const DeleteTopic = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const topicId = req.params.topicId
  deleteTopicService({
    topicId,
  }).then((result) => {
    if (result) {
      return res
        .status(200)
        .json({
          status: true,
          ...result,
        })
    } else {
      return res
        .status(200)
        .json({
          status: false,
          message: GLOBAL_MESSAGES.TRY_AGAIN
        })
    }
  })
    .catch((error: any) => {
      loggerErrorApi(res, 200, error)
      return res.status(200)
        .json({
          status: false,
          message: error
        })
    })
}

const CreateContentSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    topicId: Joi.string().required(),
    content: Joi.object().required(),
  })

  validateRequest(req, next, schema)
}

const CreateContent = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const {
    topicId,
    content
  } = req.body
  const userId = user._id
  createContentService({
    userId,
    topicId,
    content
  }).then((result) => {
    if (result) {
      return res
        .status(200)
        .json({
          status: true,
          ...result,
        })
    } else {
      return res
        .status(200)
        .json({
          status: false,
          message: GLOBAL_MESSAGES.TRY_AGAIN
        })
    }
  })
    .catch((error: any) => {
      loggerErrorApi(res, 200, error)
      return res.status(200)
        .json({
          status: false,
          message: error
        })
    })
}

const UpdateContentSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    contentId: Joi.string().required(),
    content: Joi.object().required(),
  })

  validateRequest(req, next, schema)
}

const UpdateContent = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const {
    contentId,
    content,
  } = req.body
  const userId = user._id
  updateContentService({
    userId,
    contentId,
    content
  }).then((result) => {
    if (result) {
      return res
        .status(200)
        .json({
          status: true,
          ...result,
        })
    } else {
      return res
        .status(200)
        .json({
          status: false,
          message: GLOBAL_MESSAGES.TRY_AGAIN
        })
    }
  })
    .catch((error: any) => {
      loggerErrorApi(res, 200, error)
      return res.status(200)
        .json({
          status: false,
          message: error
        })
    })
}

const UpdateDocumentActiveSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    documentId: Joi.string().required(),
    active: Joi.boolean().required(),
  })

  validateRequest(req, next, schema)
}

const UpdateDocumentActive = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const {
    documentId,
    active
  } = req.body
  const userId = user._id
  updateDocumentActiveService({
    userId,
    documentId,
    active
  }).then((result) => {
    if (result) {
      return res
        .status(200)
        .json({
          status: true,
          ...result,
        })
    } else {
      return res
        .status(200)
        .json({
          status: false,
          message: GLOBAL_MESSAGES.TRY_AGAIN
        })
    }
  })
    .catch((error: any) => {
      loggerErrorApi(res, 200, error)
      return res.status(200)
        .json({
          status: false,
          message: error
        })
    })
}

const UpdateMainTopicActiveSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    mainTopicId: Joi.string().required(),
    active: Joi.boolean().required(),
  })

  validateRequest(req, next, schema)
}

const UpdateMainTopicActive = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const {
    mainTopicId,
    active
  } = req.body
  const userId = user._id
  updateMainTopicActiveService({
    userId,
    mainTopicId,
    active
  }).then((result) => {
    if (result) {
      return res
        .status(200)
        .json({
          status: true,
          ...result,
        })
    } else {
      return res
        .status(200)
        .json({
          status: false,
          message: GLOBAL_MESSAGES.TRY_AGAIN
        })
    }
  })
    .catch((error: any) => {
      loggerErrorApi(res, 200, error)
      return res.status(200)
        .json({
          status: false,
          message: error
        })
    })
}

const UpdateTopicActiveSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    topicId: Joi.string().required(),
    active: Joi.boolean().required(),
  })

  validateRequest(req, next, schema)
}

const UpdateTopicActive = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const {
    topicId,
    active
  } = req.body
  const userId = user._id
  updateTopicActiveService({
    userId,
    topicId,
    active
  }).then((result) => {
    if (result) {
      return res
        .status(200)
        .json({
          status: true,
          ...result,
        })
    } else {
      return res
        .status(200)
        .json({
          status: false,
          message: GLOBAL_MESSAGES.TRY_AGAIN
        })
    }
  })
    .catch((error: any) => {
      loggerErrorApi(res, 200, error)
      return res.status(200)
        .json({
          status: false,
          message: error
        })
    })
}

const ListDocument = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const featureName = req.params.featureName
  listDocumentService({
    featureName
  }).then((result) => {
    if (result) {
      return res
        .status(200)
        .json({
          status: true,
          ...result,
        })
    } else {
      return res
        .status(200)
        .json({
          status: false,
          message: GLOBAL_MESSAGES.TRY_AGAIN
        })
    }
  })
    .catch((error: any) => {
      loggerErrorApi(res, 200, error)
      return res.status(200)
        .json({
          status: false,
          message: error
        })
    })
}

const DetailDocumentTopic = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const topicId = req.params.topicId
  detailDocumentTopicService({
    topicId,
  }).then((result) => {
    if (result) {
      return res
        .status(200)
        .json({
          status: true,
          ...result,
        })
    } else {
      return res
        .status(200)
        .json({
          status: false,
          message: GLOBAL_MESSAGES.TRY_AGAIN
        })
    }
  })
    .catch((error: any) => {
      loggerErrorApi(res, 200, error)
      return res.status(200)
        .json({
          status: false,
          message: error
        })
    })
}

const CreateSubTopicSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    topicId: Joi.string().required(),
    title: Joi.string().trim().max(30).required(),
    description: Joi.string().empty("").allow(null),
    method: Joi.string().allow(null),
    index: Joi.number().required()
  })

  validateRequest(req, next, schema)
}

const CreateSubTopic = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const {
    topicId,
    title,
    description,
    method,
    index
  } = req.body
  const userId = user._id
  createSubTopicService({
    userId,
    topicId,
    title,
    description,
    method,
    index
  }).then((result) => {
    if (result) {
      return res
        .status(200)
        .json({
          status: true,
          ...result,
        })
    } else {
      return res
        .status(200)
        .json({
          status: false,
          message: GLOBAL_MESSAGES.TRY_AGAIN
        })
    }
  })
    .catch((error: any) => {
      loggerErrorApi(res, 200, error)
      return res.status(200)
        .json({
          status: false,
          message: error
        })
    })
}

const UpdateSubTopicSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    subTopicId: Joi.string().required(),
    title: Joi.string().trim().max(30).required(),
    description: Joi.string().empty("").allow(null),
    method: Joi.string().allow(null),
    index: Joi.number().required()
  })

  validateRequest(req, next, schema)
}

const UpdateSubTopic = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const {
    subTopicId,
    title,
    description,
    method,
    index
  } = req.body
  const userId = user._id
  updateSubTopicService({
    userId,
    subTopicId,
    title,
    description,
    method,
    index
  }).then((result) => {
    if (result) {
      return res
        .status(200)
        .json({
          status: true,
          ...result,
        })
    } else {
      return res
        .status(200)
        .json({
          status: false,
          message: GLOBAL_MESSAGES.TRY_AGAIN
        })
    }
  })
    .catch((error: any) => {
      loggerErrorApi(res, 200, error)
      return res.status(200)
        .json({
          status: false,
          message: error
        })
    })
}
export {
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
}