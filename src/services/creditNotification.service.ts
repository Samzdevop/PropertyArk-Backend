import prisma from "../prisma";
import { sendGraphMail } from "./mail.services";
import { MailInterface } from "../interfaces/mail.interfaces";
import { render } from "../utils/mailTemplate";
import Logger from "../config/logger";
import { NotificationType } from "@prisma/client";

export class CreditNotificationService {
  static async sendPointsDeducted(
    userId: string,
    points: number,
    remaining: number,
    reason: string
  ): Promise<void> {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { email: true, fullName: true },
    });
    if (!user) return;

    const title = "Credit Points Deducted";
    const message = `${points} credit point(s) were deducted from your account. Reason: ${reason}. Remaining balance: ${remaining} points.`;

    try {
      await prisma.notification.create({
        data: {
          userId,
          type: NotificationType.GENERAL,
          title,
          message,
          data: { points, remaining, reason, kind: "POINTS_DEDUCTED" },
        },
      });
    } catch (err) {
      Logger.error(`Failed to create in-app deduction notification:`, err);
    }

    try {
      const html = await render("credit-deducted", {
        fullName: user.fullName,
        points,
        remaining,
        reason,
        currentYear: new Date().getFullYear(),
      });
      const mailOptions: MailInterface = {
        to: user.email,
        from: `"Property Ark" ${process.env.SENDER_EMAIL}`,
        subject: `${points} credit point(s) deducted from your account`,
        text: message,
        html,
      };
      if (process.env.NODE_ENV !== "test") await sendGraphMail(mailOptions);
    } catch (err) {
      Logger.error(`Failed to send deduction email:`, err);
    }
  }

  static async sendPointsGifted(
    userId: string,
    points: number,
    newBalance: number,
    grantName: string,
    reason?: string,
    expiresAt?: Date
  ): Promise<void> {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { email: true, fullName: true },
    });
    if (!user) return;

    const title = "You've received Credit Points 🎉";
    const message = `You've been gifted ${points} credit point(s) — "${grantName}". New balance: ${newBalance} points.${expiresAt ? ` Expires: ${expiresAt.toDateString()}` : ""}`;

    try {
      await prisma.notification.create({
        data: {
          userId,
          type: NotificationType.GENERAL,
          title,
          message,
          data: { points, newBalance, grantName, reason, expiresAt, kind: "POINTS_GIFTED" },
        },
      });
    } catch (err) {
      Logger.error(`Failed to create in-app gift notification:`, err);
    }

    try {
      const html = await render("credit-gifted", {
        fullName: user.fullName,
        points,
        newBalance,
        grantName,
        reason: reason || "",
        expiresAt: expiresAt ? expiresAt.toDateString() : null,
        currentYear: new Date().getFullYear(),
      });
      const mailOptions: MailInterface = {
        to: user.email,
        from: `"Property Ark" ${process.env.SENDER_EMAIL}`,
        subject: `You've been gifted ${points} credit points!`,
        text: message,
        html,
      };
      if (process.env.NODE_ENV !== "test") await sendGraphMail(mailOptions);
    } catch (err) {
      Logger.error(`Failed to send gift email:`, err);
    }
  }
}