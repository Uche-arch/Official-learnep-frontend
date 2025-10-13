import { headers } from "next/headers";
import { Quiz } from "@/features/quizzes/lib/types/quizTypes";

export async function getQuizzes(accessToken: string): Promise<Quiz> {
  const host = (await headers()).get('host') || '';
  const apiUrl = `https://${host}/api/v1/quizzes/`;
  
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
    console.error('Error in getQuizzes:', error);
    throw error;
  }
}