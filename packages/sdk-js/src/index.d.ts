export type CreatePostInput = {
  socialAccountIds: string[];
  text?: string;
  mediaUrls?: string[];
  scheduledAt?: string;
  idempotencyKey?: string;
};

export type PostLayerClientOptions = {
  apiKey: string;
  baseUrl?: string;
  fetchImpl?: typeof fetch;
};

export declare class PostLayer {
  constructor(options: PostLayerClientOptions);
  request(method: string, path: string, opts?: { body?: unknown; idempotencyKey?: string }): Promise<unknown>;
  listAccounts(): Promise<unknown>;
  createPost(input: CreatePostInput): Promise<unknown>;
  getPost(postId: string): Promise<unknown>;
  cancelPost(postId: string): Promise<unknown>;
  health(): Promise<unknown>;
}

export default PostLayer;
