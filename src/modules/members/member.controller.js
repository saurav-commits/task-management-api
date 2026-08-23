const memberService = require("./member.service");

async function getMembers(req, res, next) {
  try {
    const members = await memberService.getMembers({
      orgId: req.auth.orgId,
    });

    return res.status(200).json({
      data: members,
    });
  } catch (error) {
    next(error);
  }
}

async function addMember(req, res, next) {
  try {
    const member = await memberService.addMember({
      orgId: req.auth.orgId,
      userId: req.body.userId,
      role: req.body.role,
    });

    return res.status(201).json({
      message: "Member added successfully",
      data: member,
    });
  } catch (error) {
    next(error);
  }
}

async function updateMemberRole(req, res, next) {
  try {
    const member = await memberService.updateMemberRole({
      orgId: req.auth.orgId,
      userId: req.params.userId,
      role: req.body.role,
    });

    return res.status(200).json({
      message: "Member role updated successfully",
      data: member,
    });
  } catch (error) {
    next(error);
  }
}

async function removeMember(req, res, next) {
  try {
    const member = await memberService.removeMember({
      orgId: req.auth.orgId,
      userId: req.params.userId,
    });

    return res.status(200).json({
      message: "Member removed successfully",
      data: member,
    });
  } catch (error) {
    next(error);
  }
}




module.exports = {
  getMembers,
    addMember,
  updateMemberRole,
  removeMember,
};