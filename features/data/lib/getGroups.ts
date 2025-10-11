import { headers } from "next/headers";
import { Group } from "@/features/groups/lib/types/groupTypes";

export async function getGroups(accessToken: string): Promise<Group> {
  const host = (await headers()).get('host') || '';
  const apiUrl = `https://${host}/api/v1/groups/`;
  
  try {
    const response = await fetch(apiUrl, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
    });
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error('API Error Response:', errorText, response.status);
    }
    
    return await response.json();
    
  } catch (error) {
    console.error('Error in getGroups:', error);
    throw error;
  }
}