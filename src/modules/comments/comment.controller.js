const commentService = require("./comment.service");

async function createComment(req, res, next) {
  try {
    const comment = await commentService.createComment({
      taskId: req.params.id,
      userId: req.auth.userId,
      orgId: req.auth.orgId,
      content: req.body.content,
    });

    return res.status(201).json({
      message: "Comment created successfully",
      data: comment,
    });
  } catch (error) {
    next(error);
  }
}

async function getTaskComments(req, res, next) {
  try {
    const result = await commentService.getTaskComments({
      taskId: req.params.id,
      orgId: req.auth.orgId,
      page: req.validatedQuery.page,
      limit: req.validatedQuery.limit,
    });

    return res.status(200).json({
      data: result.comments,
      pagination: result.pagination,
    });
  } catch (error) {
    next(error);
  }
}

async function updateComment(req, res, next) {
  try {
    const comment = await commentService.updateComment({
      commentId: req.params.commentId,
      userId: req.auth.userId,
      orgId: req.auth.orgId,
      content: req.body.content,
    });

    return res.status(200).json({
      message: "Comment updated successfully",
      data: comment,
    });
  } catch (error) {
    next(error);
  }
}

async function deleteComment(req, res, next) {
  try {
    await commentService.deleteComment({
      commentId: req.params.commentId,
      userId: req.auth.userId,
      orgId: req.auth.orgId,
    });

    return res.status(200).json({
      message: "Comment deleted successfully",
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  createComment,
    getTaskComments,
    updateComment,
    deleteComment,
};