import { headers } from "next/headers";
import { Session } from "@/features/sessions/lib/types/sessionTypes";

export async function getSessions(accessToken: string): Promise<Session> {
  const host = (await headers()).get('host') || '';
  const apiUrl = `https://${host}/api/v1/live-sessions/`;
  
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
    console.error('Error in getSessions:', error);
    throw error;
  }
}