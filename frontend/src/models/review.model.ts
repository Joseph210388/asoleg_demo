export interface Review {
  id: number;
  user_id: number;
  bufete_id: number;
  puntuacion: number;
  comentario: string | null;
  status: "pending" | "approved" | "rejected";
  created_at: string;
}
