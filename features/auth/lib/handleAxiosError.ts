import { AxiosError } from "axios";

export default function handleAxiosError(error: unknown) {
  const isAxiosError = (error: unknown): error is AxiosError =>
    !!(error && (error as AxiosError).isAxiosError)
  
  if (!isAxiosError(error)) {
    console.error('Unknown error occurred:', error);
    throw new Error('An unknown error occurred.');
  }
  
  if (error.response) {
    // Request made. Server response with status code outside 2xx
    const { status, data } = error.response;
    console.error('Server responded with error:', { status, data });
  } else if (error.request) {
    // The request was made but no response from the server
    console.error('No response received:', error.request);
  } else {
    // Something happens while setting up request
    console.error('Error setting up the request:', error.message);
  }
};
