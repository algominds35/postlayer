export type MetaPageCandidate = {
  pageId: string;
  pageName: string;
  pageAccessToken: string;
  igUserId?: string;
  igUsername?: string;
  igAvatarUrl?: string | null;
};

export type MetaTokenExchange = {
  accessToken: string;
  expiresIn?: number;
  tokenType?: string;
};

export type MetaUserProfile = {
  id: string;
  name?: string;
};
