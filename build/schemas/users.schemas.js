"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.switchRoleSchema = exports.completeInquirySchema = exports.changePasswordSchema = exports.getSuspendedUsersSchema = exports.unsuspendUserSchema = exports.suspendUserSchema = exports.selfDeleteAccountSchema = exports.updateUserSchema = void 0;
const zod_1 = require("zod");
const phoneFormat_1 = require("../utils/phoneFormat");
exports.updateUserSchema = zod_1.z.object({
    body: zod_1.z.object({
        fullName: zod_1.z.string().min(1, 'Full name is required').optional(),
        location: zod_1.z.string().min(1, 'Location is required').optional(),
        avatar: zod_1.z.string().url('Avatar must be a valid URL').optional(),
        phone: zod_1.z.string()
            .min(10, "Phone must be at least 10 digits")
            .refine((val) => (0, phoneFormat_1.validatePhoneNumber)(val), {
            message: "Phone must be in valid international format (+XXX...) or local Nigerian format (0XXX...)"
        })
            .optional(),
    }),
});
exports.selfDeleteAccountSchema = zod_1.z.object({
    body: zod_1.z.object({
        password: zod_1.z
            .string()
            .min(8, 'Password must be at least 8 characters long')
            .optional(),
        reason: zod_1.z
            .string()
            .max(500, 'Reason must be less than 500 characters')
            .optional(),
        confirmationPhrase: zod_1.z
            .string()
            .refine((val) => val === 'DELETE MY ACCOUNT', { message: 'Please type "DELETE MY ACCOUNT" exactly to confirm' }),
    }),
});
exports.suspendUserSchema = zod_1.z.object({
    params: zod_1.z.object({
        userId: zod_1.z.string().cuid("Invalid user ID"),
    }),
    body: zod_1.z.object({
        reason: zod_1.z
            .string()
            .max(500, "Reason must be less than 500 characters")
            .optional(),
    }),
});
exports.unsuspendUserSchema = zod_1.z.object({
    params: zod_1.z.object({
        userId: zod_1.z.string().cuid("Invalid user ID"),
    }),
});
exports.getSuspendedUsersSchema = zod_1.z.object({
    query: zod_1.z.object({
        page: zod_1.z.string().optional(),
        limit: zod_1.z.string().optional(),
        role: zod_1.z.enum(["ADMIN", "VENDOR", "USER", "STAFF"]).optional(),
        search: zod_1.z.string().optional(),
    }),
});
// export const updateProfileSchema = z.object({
//   body: z.object({
//     fullName: z.string().min(1, 'Full name is required').optional(),
//     location: z.string().min(1, 'Location is required').optional(),
//     avatar: z.string().url('Avatar must be a valid URL').optional(),
//     phone: z.string()
//       .min(10, "Phone must be at least 10 digits")
//       .refine((val) => validatePhoneNumber(val), {
//         message: "Phone must be in valid international format (+XXX...) or local Nigerian format (0XXX...)"
//       })
//       .optional(),
//     companyName: z.string().min(1, 'Company name is required').optional(),
//   }),
// });
exports.changePasswordSchema = zod_1.z.object({
    body: zod_1.z.object({
        // currentPassword: z.string().min(1, 'Current password is required'),
        newPassword: zod_1.z.string().min(8, 'New password must be at least 8 characters long'),
        confirmPassword: zod_1.z.string().min(1, 'Password confirmation is required'),
    }).refine((data) => data.newPassword === data.confirmPassword, {
        message: "New password and confirmation do not match",
        path: ["confirmPassword"],
    }),
});
exports.completeInquirySchema = zod_1.z.object({
    params: zod_1.z.object({
        inquiryId: zod_1.z.string().cuid("Invalid inquiry ID")
    }),
    body: zod_1.z.object({
        satisfactionStatus: zod_1.z.enum(['SATISFIED', 'NOT_SATISFIED', 'OTHERS'], {
            errorMap: () => ({ message: "Satisfaction status must be SATISFIED, NOT_SATISFIED, or OTHERS" })
        }),
        satisfactionComment: zod_1.z.string().optional()
    }).refine((data) => {
        if (data.satisfactionStatus === 'OTHERS' && !data.satisfactionComment) {
            return false;
        }
        return true;
    }, {
        message: "Comment is required when satisfaction status is OTHERS",
        path: ["satisfactionComment"]
    })
});
exports.switchRoleSchema = zod_1.z.object({
    body: zod_1.z.object({
        role: zod_1.z.enum(['USER', 'VENDOR'], {
            errorMap: () => ({ message: "Role must be either 'USER' or 'VENDOR'" }),
        }),
    }),
});
// export const adminUpdateUserSchema = z.object({
//   body: z.object({
//     fullName: z.string().min(1, 'Full name is required').optional(),
//     location: z.string().min(1, 'Location is required').optional(),
//     avatar: z.string().url('Avatar must be a valid URL').optional(),
//     phone: z.string()
//       .min(10, "Phone must be at least 10 digits")
//       .refine((val) => validatePhoneNumber(val), {
//         message: "Phone must be in valid international format (+XXX...) or local Nigerian format (0XXX...)"
//       })
//       .optional(),
//     companyName: z.string().min(1, 'Company name is required').optional(),
//     role: z.enum(['ADMIN', 'FARM_KEEPER', 'COWORKER', 'VET']).optional(),
//     isSuspended: z.boolean().optional(),
//   }),
// });
