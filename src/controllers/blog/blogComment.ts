import {
    NextFunction,
    Request,
    Response
} from "express"
import Joi from "joi"
import validateRequest from "../../middlewares/validateRequest"
import {
    createBlogComment as createBlogCommentService,
    listBlogComment as listBlogCommentService,
    likeBlogComment as LikeBlogCommentService,
    dislikeBlogComment as DislikeBlogCommentService,
    reportBlogComment as ReportBlogCommentService
} from "../../services/blog/blogComment"
import {
    GLOBAL_MESSAGES
} from "../../consts/globalMessages"
import {
    loggerErrorApi
} from '../../middlewares/log'

const CreateBlogCommentSchema = (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    const schema = Joi.object({
        blogId: Joi.string().required(),
        comment: Joi.string()
          .min(25)
          .max(200)
          .required()
    })

    validateRequest(req, next, schema)
}

const CreateBlogComment = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    const {
        user
    }: any = req
    const address = user.address ? user.address : ""
    const {
        blogId,
        comment
    } = req.body
    createBlogCommentService({
        address,
        blogId,
        comment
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

const ListBlogCommentSchema = (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    const schema = Joi.object({
        requestedAt: Joi.number(),
        blogId: Joi.string().empty(""),
        sort: Joi.string().empty(""),
        page: Joi.number().required(),
        limit: Joi.number().required()
    })

    validateRequest(req, next, schema)
}

const ListBlogComment = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    const {
        blogId,
        sort,
        page,
        limit,
        requestedAt
    } = req.body

    const {
        user
    }: any = req
    const userId = user._id ? user._id : null
    const address = user.address ? user.address : ""

    listBlogCommentService({
        blogId,
        sort,
        page,
        limit,
        userId,
        address,
        requestedAt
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

const LikeBlogCommentSchema = (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    const schema = Joi.object({
        blogCommentId: Joi.string().required()
    })

    validateRequest(req, next, schema)
}

const LikeBlogComment = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    const {
        user
    }: any = req
    const address = user.address ? user.address : ""
    const {
        blogCommentId
    } = req.body
    LikeBlogCommentService({
        blogCommentId,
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

const DislikeBlogCommentSchema = (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    const schema = Joi.object({
        blogCommentId: Joi.string().required()
    })

    validateRequest(req, next, schema)
}

const DislikeBlogComment = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    const {
        user
    }: any = req
    const address = user.address ? user.address : ""
    const {
        blogCommentId
    } = req.body
    DislikeBlogCommentService({
        blogCommentId,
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

const ReportBlogCommentSchema = (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    const schema = Joi.object({
        blogCommentId: Joi.string().required()
    })

    validateRequest(req, next, schema)
}

const ReportBlogComment = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    const {
        user
    }: any = req
    const address = user.address ? user.address : ""
    const {
        blogCommentId
    } = req.body
    ReportBlogCommentService({
        blogCommentId,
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

export {
    CreateBlogCommentSchema,
    CreateBlogComment,
    ListBlogCommentSchema,
    ListBlogComment,
    LikeBlogCommentSchema,
    LikeBlogComment,
    DislikeBlogCommentSchema,
    DislikeBlogComment,
    ReportBlogCommentSchema,
    ReportBlogComment
}