import { headers } from "next/headers";
import { Survey } from "@/features/surveys/lib/types/surveyTypes";

export async function getSurveys(accessToken: string): Promise<Survey> {
  const host = (await headers()).get('host') || '';
  const apiUrl = `https://${host}/api/v1/surveys/`;
  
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
    console.error('Error in getSurveys:', error);
    throw error;
  }
}