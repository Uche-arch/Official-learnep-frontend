const getSubdomain = () => {
  const hostname = window.location.hostname;
  const parts = hostname.split('.');
  if (parts.length >= 2) {
    return parts[0];
  }
  return null;
};

// Get subdomain
const subdomain = getSubdomain();

export const apiUrl = `https://${subdomain}.localdev.test:8000/api/v1/`;

// Main default domain
export const defaultUrl = `https://app.localdev.test:8000/api/v1/`

// API url with subdomain attached
export const subdomainUrl = `https://${subdomain}.localdev.test:8000/api/v1/`

export const properBaseUrl = () => {
  return subdomain ? `${subdomainUrl}` : `${defaultUrl}`;
};
