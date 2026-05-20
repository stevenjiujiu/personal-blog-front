import request from '../utils/request';
import type { PostsResponse, PostsQueryParams, PostDetailResponse } from '../types';

export const getPosts = async (params: PostsQueryParams = {}): Promise<PostsResponse> => {
  const response = await request.get<PostsResponse>('/posts', { params });
  return response.data;
};

export const getPost = async (id: number | string): Promise<PostDetailResponse> => {
  const response = await request.get<PostDetailResponse>(`/posts/${id}`);
  return response.data;
};

export const createPost = async (data: {
  title: string;
  content: string;
  category?: string;
  tags?: string[];
  cover?: string;
}) => {
  const response = await request.post('/posts', data);
  return response.data;
};

export const updatePost = async (id: number | string, data: {
  title?: string;
  content?: string;
  category?: string;
  tags?: string[];
  cover?: string;
}) => {
  const response = await request.put(`/posts/${id}`, data);
  return response.data;
};

export const deletePost = async (id: number | string) => {
  const response = await request.delete(`/posts/${id}`);
  return response.data;
};

export const getMyPosts = async (params: PostsQueryParams = {}): Promise<PostsResponse> => {
  const response = await request.get<PostsResponse>('/posts/my/posts', { params });
  return response.data;
};
