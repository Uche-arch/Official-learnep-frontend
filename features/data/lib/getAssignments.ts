import { headers } from "next/headers";
import { Assignment } from "@/features/assignments/lib/types/assignmentTypes";

export async function getAssignments(accessToken: string): Promise<Assignment> {
  const host = (await headers()).get('host') || '';
  const apiUrl = `https://${host}/api/v1/assignments/`;
  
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
    console.error('Error in getAssignments:', error);
    throw error;
  }
}