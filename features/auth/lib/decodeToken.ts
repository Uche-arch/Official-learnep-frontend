type DecodedToken = {
  organizationId: string
  userId: string,
  role: string,
  permissions: string[],
}

export default function decodeToken(token: string): DecodedToken | null {
  try {
    const payload = token.split(".")[1]; // Extract the payload part
    const decodedPayload = JSON.parse(atob(payload)); // Decode the Base64 payload
    
    return {
      organizationId: decodedPayload.organization_id,
      userId: decodedPayload.user_id,
      role: decodedPayload.role,
      permissions: decodedPayload.permissions || [],
    };
  } catch (error) {
    console.error("Invalid token:", error);
    return null;
  }
}
