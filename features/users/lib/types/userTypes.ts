interface UserBase {
  firstName: string;
  lastName: string;
  email: string;
  biography: string;
}

export interface UserProfileData extends UserBase {
  phone: string;
  image: string | null;
}

export interface UserData extends UserBase {
  role: string;
  groups: string[];
  username: string;
  active: boolean;
  deactivateAt?: string;
  password?: string;
}

export interface User extends UserBase {
  id: string;
  username: string;
  fullname: string;
  role: string;
  roleId: string;
  groups: string[];
  groupTitles: string[];
  permissions: string[];
  permissionCodenames: string[];
  phone: string;
  avatar: string | null;
  registered: string;
  lastLogin: string;
  active: boolean;
  deactivateAt: string;
}

export interface CurrentUser extends User {
  viewAsToken: string;
}

export interface UserApiResponse {
  url: string;
  id: string;
  first_name: string;
  last_name: string;
  fullname: string;
  groups: string[];
  group_titles: string[];
  email: string;
  username: string;
  biography: string;
  phone: string;
  avatar: string | null;
  role: string;
  role_id: string;
  permissions: string[];
  permission_codenames: string[];
  is_active: boolean;
  last_login: string;
  date_joined: string;
  date_updated: string;
  deactivated_at: string;
}

export interface CurrentUserApiResponse extends UserApiResponse {
  view_as_token: string;
}

export interface UserCourse {
  id: string;
  title: string;
  code: string;
  status: string;
  enrolledAt: string;
  updatedAt: string;
  userId: string;
}

export interface UserCourseApiResponse {
  url: string;
  id: string;
  group_titles: string[];
  title: string;
  category: string;
  description: string;
  status: string;
  image: string;
  code: string;
  price: string;
  slug: string;
  created_at: string;
  updated_at: string;
}

export interface UserGroup {
  id: string;
  title: string;
  code: string;
  status: string;
  createdAt: string;
  updatedAt: string;
}

export interface UserGroupApiResponse {
  url: string;
  id: `${string}-${string}-${string}-${string}-${string}`;
  title: string;
  description: string;
  status: string;
  code: string;
  slug: string;
  created_at: string;
  updated_at: string;
}

export interface VerifyEmailPayload {
  action?: string;
  email?: string;
  code?: string;
}

export interface ChangeEmailPayload {
  newEmail: string;
  password: string;
}

export interface UpdatePasswordPayload {
  oldPassword: string;
  newPassword: string;
  confirmPassword: string;
}

export interface UploadCSVContext {
  previousUsers: User[];
}

type CSVSkippedUserResponse = {
  email: string;
  reason: string;
}

export interface UploadCSVResponse {
  created: User[];
  updated: User[];
  skipped: CSVSkippedUserResponse[];
}
