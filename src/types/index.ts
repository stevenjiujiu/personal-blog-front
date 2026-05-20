export interface User {
  id: number;
  username: string;
  email: string;
  avatar: string | null;
  created_at: string;
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface RegisterRequest {
  username: string;
  email: string;
  password: string;
}

export interface AuthResponse {
  message: string;
  token: string;
  user: User;
}

export interface ApiError {
  error: string;
  details?: string;
}

export interface Post {
  id: number;
  title: string;
  content: string;
  cover: string | null;
  category: string | null;
  tags: string[] | null;
  author_id: number;
  author_name: string;
  author_avatar: string | null;
  views: number;
  created_at: string;
  updated_at: string;
}

export interface Pagination {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

export interface PostsResponse {
  posts: Post[];
  pagination: Pagination;
}

export interface PostDetailResponse {
  post: Post;
}

export interface PostsQueryParams {
  page?: number;
  pageSize?: number;
  category?: string;
  keyword?: string;
  author?: number;
}

export interface Category {
  id: number;
  name: string;
  description: string | null;
  created_at: string;
}
