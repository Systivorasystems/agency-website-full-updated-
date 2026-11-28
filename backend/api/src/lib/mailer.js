import nodemailer from "nodemailer";
import { config } from "../config.js";

let transport = null;
if (config.smtpUrl) transport = nodemailer.createTransport(config.smtpUrl);

export const emailEnabled = Boolean(transport);

/** Sends a plain-text email. Never throws: email problems must not break the request. */
export async function sendMail({ to, subject, text, replyTo }) {
  if (!transport || !to) return false;
  try {
    await transport.sendMail({ from: config.emailFrom, to, subject, text, replyTo });
    return true;
  } catch (error) {
    console.error("email send failed:", error instanceof Error ? error.message : error);
    return false;
  }
}
