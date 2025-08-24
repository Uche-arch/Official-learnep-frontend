export interface VerifyEmailPayload {
  action?: string;
  email?: string;
  code?: string;
}

// Describe the structure of an organization
export interface Organization{
  id: string;
  name: string;
  email: string;
  type: string;
  size: string;
  domain: string;
  customDomain: string;
  description: string;
}

// Describe the structure for create organization payload
export interface CreateOrganizationPayload {
  domain: string;
  email: string;
  firstName: string;
  lastName: string;
  password: string;
}

export type CreateOrganizationResponse = {
  message: string;
  domain: string;
  access: string;
};

// Describe the update request payload structure
export interface UpdateOrganizationPayload {
  name?: string;
  type?: string;
  size?: string;
}
