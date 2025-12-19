// src/types/postAppeal.ts

export interface UserSummary {
  id: number;
  first_name: string;
  last_name: string;
  avatar_url: string;
}

export interface PostAppeal {
  id: number;
  content: string;
  media_url: string;
  status: 'pending_appeal' | 'reject' | 'active';
  created_at: string;
  user: UserSummary;
}

export interface PostAppealResponse {
  total: number;
  page: number;
  limit: number;
  data: PostAppeal[];
}
