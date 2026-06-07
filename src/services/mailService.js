import nodemailer from "nodemailer";
import { mailConfig } from "../config/index.js";

const transporter = nodemailer.createTransport(mailConfig);

export const sendNotificationEmail = async (detail) => {
  const mailOptions = {
    from: mailConfig.auth.user,
    to: detail.owner_email,
    subject: `New Application for "${detail.job_title}"`,
    html: `
      <h2>New Job Application Received</h2>
      <p>Dear ${detail.owner_name},</p>
      <p>Someone has applied for the position: <strong>${detail.job_title}</strong></p>
      <table border="0" cellpadding="6">
        <tr>
          <td><strong>Applicant Name:</strong></td>
          <td>${detail.applicant_name}</td>
        </tr>
        <tr>
          <td><strong>Applicant Email:</strong></td>
          <td>${detail.applicant_email}</td>
        </tr>
        <tr>
          <td><strong>Applied At:</strong></td>
          <td>${new Date(detail.applied_at).toLocaleString()}</td>
        </tr>
      </table>
      <p>Please log in to the OpenJob dashboard to review this application.</p>
    `,
  };

  await transporter.sendMail(mailOptions);
  console.log(
    `[mail] Email sent to ${detail.owner_email} for application ${detail.application_id}`,
  );
};
