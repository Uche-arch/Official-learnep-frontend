export interface GroupData {
  title: string;
  description: string;
  image: File | string | null;
  status: string;
  code: string;
}

export interface Group extends GroupData {
  id: `${string}-${string}-${string}-${string}-${string}`;
  slug: string;
  users: string[];
  users_count: number;
  createdAt: string;
  updatedAt: string;
}

export interface GroupApiResponse {
  url: string;
  id: `${string}-${string}-${string}-${string}-${string}`;
  title: string;
  description: string;
  status: string;
  image: File | string | null;
  code: string;
  slug: string;
  users: string[];
  users_count: number;
  created_at: string;
  updated_at: string;
}

// Define the shape of your context object returned from onMutate
export interface MutationContext {
  previousGroups?: Group[];
}