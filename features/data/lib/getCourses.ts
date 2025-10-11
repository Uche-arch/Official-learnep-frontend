import { headers } from "next/headers";
import { Course } from "@/features/courses/lib/types/courseType";

export async function getCourses(accessToken: string): Promise<Course> {
  const host = (await headers()).get('host') || '';
  const apiUrl = `https://${host}/api/v1/courses/`;
  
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
    console.error('Error in getCourses:', error);
    throw error;
  }
}