export interface User {
  id: number;
  email: string;
  language_id: number | null;
  primer_login: boolean;
  created_at: string;
  is_deleted: boolean;
}
