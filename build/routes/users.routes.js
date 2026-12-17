"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.usersRouter = void 0;
const express_1 = require("express");
const errorHandler_middleware_1 = require("../middlewares/errorHandler.middleware");
const validateRequest_middleware_1 = require("../middlewares/validateRequest.middleware");
const users_schemas_1 = require("../schemas/users.schemas");
const roleCheck_middleware_1 = require("../middlewares/roleCheck.middleware");
const users_controller_1 = require("../contollers/users.controller");
const upload_1 = require("../config/upload");
exports.usersRouter = (0, express_1.Router)();
exports.usersRouter.get('/profile', errorHandler_middleware_1.authenticateJWT, users_controller_1.getProfile);
exports.usersRouter.patch('/update', // ← Explicit route
errorHandler_middleware_1.authenticateJWT, (0, validateRequest_middleware_1.validateRequest)(users_schemas_1.updateUserSchema), users_controller_1.updateProfile);
exports.usersRouter.patch('/change-password', errorHandler_middleware_1.authenticateJWT, (0, validateRequest_middleware_1.validateRequest)(users_schemas_1.changePasswordSchema), users_controller_1.changePassword);
exports.usersRouter.patch('/switch-role', errorHandler_middleware_1.authenticateJWT, (0, roleCheck_middleware_1.requireRoles)(['USER', 'VENDOR']), (0, validateRequest_middleware_1.validateRequest)(users_schemas_1.switchRoleSchema), users_controller_1.switchRole);
exports.usersRouter.patch('/avatar', errorHandler_middleware_1.authenticateJWT, upload_1.uploadAvatar.single('avatar'), users_controller_1.updateAvatar);
exports.usersRouter.delete('/avatar', errorHandler_middleware_1.authenticateJWT, users_controller_1.removeAvatar);
exports.usersRouter.get('/dashboard', errorHandler_middleware_1.authenticateJWT, (0, roleCheck_middleware_1.requireRoles)(['USER']), users_controller_1.getUserDashboard);
exports.usersRouter.get('/inquiries/stats', errorHandler_middleware_1.authenticateJWT, (0, roleCheck_middleware_1.requireRoles)(['USER']), users_controller_1.getUserInquiriesStats);
exports.usersRouter.patch('/:inquiryId/complete', errorHandler_middleware_1.authenticateJWT, (0, roleCheck_middleware_1.requireRoles)(['USER']), (0, validateRequest_middleware_1.validateRequest)(users_schemas_1.completeInquirySchema), users_controller_1.completeInquiry);
exports.usersRouter.delete('/account', errorHandler_middleware_1.authenticateJWT, (0, validateRequest_middleware_1.validateRequest)(users_schemas_1.selfDeleteAccountSchema), users_controller_1.selfDeleteAccount);
exports.usersRouter.get('/', errorHandler_middleware_1.authenticateJWT, (0, roleCheck_middleware_1.requireRoles)(['ADMIN']), users_controller_1.getAllUsers);
exports.usersRouter.patch('/:userId', errorHandler_middleware_1.authenticateJWT, (0, roleCheck_middleware_1.requireRoles)(['ADMIN']), users_controller_1.adminUpdateUser);
exports.usersRouter.delete('/:userId', errorHandler_middleware_1.authenticateJWT, (0, roleCheck_middleware_1.requireRoles)(['ADMIN']), users_controller_1.deleteUser);
exports.usersRouter.patch("/admin/:userId/suspend", errorHandler_middleware_1.authenticateJWT, (0, roleCheck_middleware_1.requireRoles)(["ADMIN"]), (0, validateRequest_middleware_1.validateRequest)(users_schemas_1.suspendUserSchema), users_controller_1.suspendUser);
// Admin: lift suspension
exports.usersRouter.patch("/admin/:userId/unsuspend", errorHandler_middleware_1.authenticateJWT, (0, roleCheck_middleware_1.requireRoles)(["ADMIN"]), (0, validateRequest_middleware_1.validateRequest)(users_schemas_1.unsuspendUserSchema), users_controller_1.unsuspendUser);
// Admin: list suspended users
exports.usersRouter.get("/admin/suspended", errorHandler_middleware_1.authenticateJWT, (0, roleCheck_middleware_1.requireRoles)(["ADMIN"]), (0, validateRequest_middleware_1.validateRequest)(users_schemas_1.getSuspendedUsersSchema), users_controller_1.getSuspendedUsers);
