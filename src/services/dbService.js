import pg from "pg";
import { dbConfig } from "../config/index.js";

const { Pool } = pg;

const pool = new Pool(dbConfig);

export const getApplicationDetail = async (applicationId) => {
  const query = {
    text: `
      SELECT
        applications.id            AS application_id,
        applications.created_at    AS applied_at,
        applicant.name             AS applicant_name,
        applicant.email            AS applicant_email,
        jobs.title                 AS job_title,
        owner.email                AS owner_email,
        owner.name                 AS owner_name
      FROM applications
      JOIN users AS applicant ON applications.user_id = applicant.id
      JOIN jobs               ON applications.job_id  = jobs.id
      JOIN users AS owner     ON jobs.created_by      = owner.id
      WHERE applications.id = $1
    `,
    values: [applicationId],
  };

  const result = await pool.query(query);
  return result.rows[0] || null;
};
