import { NextFunction, Request, Response } from "express"
import { GLOBAL_MESSAGES } from "../consts/globalMessages"
import { loggerErrorApi } from "../middlewares/log"
import {
  createPermission as createPermissionService,
  deletePermission as deletePermissionService,
  listPermissionForOwner as listPermissionForOwnerService,
  listPermissionForRepresentative as listPermissionForRepresentativeService,
  detailPermission as detailPermissionService,
  updateStatusPermission as updateStatusPermissionService,
  updatePermission as updatePermissionService,
  getAllFeaturePermission as getAllFeaturePermissionService,
  deleteMyPermission as deleteMyPermissionService,
  listPermissionForRepresentativeAccepted as listPermissionForRepresentativeAcceptedService,
  getPermissionFeature as getPermissionFeatureService,
  getListReport as getListReportService
} from "../services/permission"
import Joi from "joi"
import validateRequest from "../middlewares/validateRequest"

const CreatePermissionSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    representative: Joi.string().required(),
    feature: Joi.array().required(),
  })
  validateRequest(req, next, schema)
}

const CreatePermission = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    representative,
    feature
  } = req.body
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  createPermissionService({
    address,
    representative,
    feature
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

const DeletePermissionSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    representative: Joi.string().required(),
  })
  validateRequest(req, next, schema)
}

const DeletePermission = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    representative
  } = req.body
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  deletePermissionService({
    address,
    representative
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

const ListPermissionForOwnerSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    feature: Joi.string().empty(""),
    sort: Joi.string().empty(""),
    page: Joi.number().required(),
    limit: Joi.number().required(),
  })
  validateRequest(req, next, schema)
}

const ListPermissionForOwner = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    feature,
    sort,
    page,
    limit
  } = req.body
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  listPermissionForOwnerService({
    address,
    feature,
    sort,
    page,
    limit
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

const ListPermissionForRepresentativeSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    feature: Joi.string().empty(""),
    sort: Joi.string().empty(""),
    page: Joi.number().required(),
    limit: Joi.number().required(),
  })
  validateRequest(req, next, schema)
}

const ListPermissionForRepresentative = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    feature,
    sort,
    page,
    limit
  } = req.body
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  listPermissionForRepresentativeService({
    address,
    feature,
    sort,
    page,
    limit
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

const DetailPermissionSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    representative: Joi.string().required()
  })
  validateRequest(req, next, schema)
}

const DetailPermission = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    representative
  } = req.body
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  detailPermissionService({
    representative,
    address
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

const UpdateStatusPermissionSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    owner: Joi.string().required(),
    status: Joi.string().required()
  })
  validateRequest(req, next, schema)
}

const UpdateStatusPermission = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    owner,
    status
  } = req.body
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  updateStatusPermissionService({
    address,
    owner,
    status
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

const UpdatePermissionSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    representative: Joi.string().required(),
    features: Joi.array().items(Joi.string()).required()
  })
  validateRequest(req, next, schema)
}

const UpdatePermission = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    features,
    representative
  } = req.body
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  updatePermissionService({ features, representative, address }).then((result) => {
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

const GetAllFeaturePermission = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  getAllFeaturePermissionService().then((result) => {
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

const DeleteMyPermissionSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    owner: Joi.string().required(),
  })
  validateRequest(req, next, schema)
}

const DeleteMyPermission = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    owner
  } = req.body
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  deleteMyPermissionService({
    address,
    owner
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

const ListPermissionForRepresentativeAcceptedSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    feature: Joi.string().empty(""),
    sort: Joi.string().empty(""),
    page: Joi.number().required(),
    limit: Joi.number().required(),
  })
  validateRequest(req, next, schema)
}

const ListPermissionForRepresentativeAccepted = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    feature,
    sort,
    page,
    limit
  } = req.body
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  listPermissionForRepresentativeAcceptedService({
    address,
    feature,
    sort,
    page,
    limit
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

const GetPermissionFeature = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  getPermissionFeatureService().then((result) => {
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

const ListPermissionReportSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    key: Joi.string().required()
  })
  validateRequest(req, next, schema)
}

const ListPermissionReport = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    key
  } = req.body
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  getListReportService({
    address,
    key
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
  CreatePermissionSchema,
  CreatePermission,
  DeletePermissionSchema,
  DeletePermission,
  ListPermissionForOwnerSchema,
  ListPermissionForOwner,
  ListPermissionForRepresentativeSchema,
  ListPermissionForRepresentative,
  DetailPermissionSchema,
  DetailPermission,
  UpdateStatusPermissionSchema,
  UpdateStatusPermission,
  UpdatePermissionSchema,
  UpdatePermission,
  GetAllFeaturePermission,
  DeleteMyPermissionSchema,
  DeleteMyPermission,
  ListPermissionForRepresentativeAcceptedSchema,
  ListPermissionForRepresentativeAccepted,
  GetPermissionFeature,
  ListPermissionReportSchema,
  ListPermissionReport
}