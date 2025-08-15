type DecodedTokenProps = {
  userId: string;
  role: string;
};

export default function decodeToken(token: string): DecodedTokenProps | null {
  try {
    const payload = token.split(".")[1];
    if (!payload) return null;
    
    // Convert Base64URL to Base64
    const base64 = payload.replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(base64.length + (4 - (base64.length % 4)) % 4, "=");
    
    const decodedPayload = JSON.parse(atob(padded));
    
    return {
      userId: decodedPayload.user_id ?? "",
      role: decodedPayload.role ?? "",
    };
  } catch (error) {
    console.error("Invalid token:", error);
    return null;
  }
}
