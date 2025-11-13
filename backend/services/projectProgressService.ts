import { query } from "./database.ts";

export interface ProjectProgress {
  id: number;
  project_id: number;
  entry_date: string;
  description: string;
  percentage: number;
  photos: string[]; // stored as JSON in DB
  created_at: Date;
}

/** 🔹 Add a new progress entry */
export const addProgressEntry = async (
  projectId: number,
  entryDate: string,
  description: string,
  percentage: number,
  photos: string[]
): Promise<ProjectProgress> => {
  const result: any = await query(
    `
    INSERT INTO project_progress 
      (project_id, entry_date, description, percentage, photos)
    VALUES (?, ?, ?, ?, ?)
    `,
    [projectId, entryDate, description, percentage, JSON.stringify(photos || [])]
  );

  const insertId = result.insertId;
  const [rows]: any = await query("SELECT * FROM project_progress WHERE id = ?", [insertId]);
  return Array.isArray(rows) ? rows[0] : rows;
};

/** 🔹 Get all progress entries for a project */
export const getProgressEntries = async (projectId: number): Promise<ProjectProgress[]> => {
  const [rows]: any = await query(
    `
    SELECT * FROM project_progress
    WHERE project_id = ?
    ORDER BY entry_date DESC
    `,
    [projectId]
  );

  // Parse JSON photos if necessary
  return (rows || []).map((r: any) => ({
    ...r,
    photos: typeof r.photos === "string" ? JSON.parse(r.photos) : r.photos || [],
  }));
};
