export interface ChecklistRow {
  id: string;
  profile_id: string;
  program_id: string;
  requirement_id: string;
  status: string;
  due_date: string;
  notes: string | null;
  updated_at: string;
}
