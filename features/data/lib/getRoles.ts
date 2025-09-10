import { headers } from "next/headers";
import { Role } from "@/features/roles/lib/types/roleTypes";

export async function getRoles(accessToken: string): Promise<Role> {
  const host = (await headers()).get('host') || '';
  const apiUrl = `https://${host}/api/v1/roles/`;
  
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
    console.error('Error in getRoles:', error);
    throw error;
  }
}