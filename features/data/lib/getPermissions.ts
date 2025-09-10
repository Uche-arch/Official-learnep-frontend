import { headers } from "next/headers";
import { Permission } from "@/features/permissions/lib/types/permissionTypes";

export async function getPermissions(accessToken: string): Promise<Permission> {
  const host = (await headers()).get('host') || '';
  const apiUrl = `https://${host}/api/v1/permissions/`;
  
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
    console.error('Error in getPermissions:', error);
    throw error;
  }
}