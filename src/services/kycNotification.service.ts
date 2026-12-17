import prisma from "../prisma";
import { sendGraphMail } from "./mail.services";
import { MailInterface } from "../interfaces/mail.interfaces";
import { render } from "../utils/mailTemplate";
import Logger from "../config/logger";
import { NotificationType } from "@prisma/client";

export class KycNotificationService {
  static async sendNinVerificationResult(
    userId: string,
    status: "VERIFIED" | "REJECTED",
    rejectionReason?: string
  ): Promise<void> {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, email: true, fullName: true },
    });

    if (!user) return;

    const isVerified = status === "VERIFIED";
    const title = isVerified ? "NIN Verified" : "NIN Verification Rejected";
    const message = isVerified
      ? `Your NIN has been verified. You can now list properties on Property Ark.`
      : `Your NIN verification was rejected. Reason: ${rejectionReason || "Invalid document"}. Please re-upload a valid NIN.`;

    // In-app notification
    try {
      await prisma.notification.create({
        data: {
          userId: user.id,
          type: isVerified
            ? NotificationType.NIN_VERIFIED
            : NotificationType.NIN_REJECTED,
          title,
          message,
          data: {
            status,
            ...(rejectionReason && { rejectionReason }),
          },
        },
      });
    } catch (err) {
      Logger.error(`Failed to create in-app KYC notification for ${user.email}:`, err);
    }

    // Email notification
    try {
      const html = await render("kyc-status", {
        fullName: user.fullName,
        isVerified,
        rejectionReason: rejectionReason || "",
        currentYear: new Date().getFullYear(),
        dashboardUrl: `${process.env.FRONTEND_URL}/vendor/dashboard`,
      });

      const mailOptions: MailInterface = {
        to: user.email,
        from: `"Property Ark" ${process.env.SENDER_EMAIL}`,
        subject: isVerified
          ? "Your NIN has been verified ✅"
          : "Action required: NIN verification rejected",
        text: message,
        html,
      };

      if (process.env.NODE_ENV !== "test") {
        await sendGraphMail(mailOptions);
      }
      Logger.info(`KYC ${status} email sent to ${user.email}`);
    } catch (err) {
      Logger.error(`Failed to send KYC email to ${user.email}:`, err);
    }
  }
}