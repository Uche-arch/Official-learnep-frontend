import { headers } from "next/headers";
import { Organization } from "@/features/organization/lib/types/organizationTypes";

export async function getCurrentOrganization(accessToken: string): Promise<Organization> {
  const host = (await headers()).get('host') || '';
  const apiUrl = `https://${host}/api/v1/organization/current/`;
  
  try {
    const response = await fetch(apiUrl, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      cache: 'no-store',
    });
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error('API Error Response:', errorText, response.status);
    }
    
    return await response.json();
    
  } catch (error) {
    console.error('Error in getCurrentOrganization:', error);
    throw error;
  }
}