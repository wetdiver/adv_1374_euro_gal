export type ProfileStatus = "pending" | "approved" | "rejected";

/** Fields that anyone can see in the gallery. */
export type PublicProfile = {
  id: string;
  screen_name: string;
  nationality: string;
  photos: string[]; // signed URLs
};

/** Full row, admin only. */
export type Profile = {
  id: string;
  screen_name: string;
  nationality: string;
  whatsapp: string;
  age: number;
  works_with_females: boolean;
  photo_paths: string[];
  id_photo_path: string | null;
  status: ProfileStatus;
  source: "self" | "admin";
  consent_at: string | null;
  reviewed_at: string | null;
  created_at: string;
};
