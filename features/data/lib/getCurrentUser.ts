import { headers } from "next/headers";
import { CurrentUser } from "@/features/users/lib/types/userTypes";

export async function getCurrentUser(accessToken: string): Promise<CurrentUser> {
  const host = (await headers()).get('host') || '';
  const apiUrl = `https://${host}/api/v1/user/me/`;
  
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
    console.error('Error in getCurrentUser:', error);
    throw error;
  }
}