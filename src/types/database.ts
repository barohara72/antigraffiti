// Supabase 데이터베이스 타입 정의

export interface Profile {
  id: string;
  username: string | null;
  avatar_url: string | null;
  updated_at: string | null;
}

export interface Post {
  id: string;
  author_id: string | null;
  title: string;
  content: string;
  content_type: 'markdown' | 'html';
  is_anonymous: boolean;
  email: string | null;
  view_count: number;
  created_at: string;
}

export interface Comment {
  id: string;
  post_id: string;
  user_id: string | null;
  parent_id: string | null;
  content: string;
  email: string | null;
  created_at: string;
}

// 프론트엔드에서 사용하는 확장 타입 (프로필 정보 포함)
export interface PostWithAuthor extends Post {
  profiles: Pick<Profile, 'username' | 'avatar_url'> | null;
}

export interface CommentWithUser extends Comment {
  profiles: Pick<Profile, 'username' | 'avatar_url'> | null;
  replies?: CommentWithUser[];
}
