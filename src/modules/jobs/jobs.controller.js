const jobsService = require("./jobs.service");

async function getJobById(req, res, next) {
  try {
    const result = await jobsService.getJobById(req.params.id,
        req.auth.orgId
    );

    return res.status(200).json({
      message: "Job fetched successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getJobById,
};