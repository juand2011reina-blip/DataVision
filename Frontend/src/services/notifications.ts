import axios from 'axios';
import { toast } from 'react-toastify';

export function getErrorMessage(error: unknown, fallback: string): string {
  if (axios.isAxiosError(error)) {
    const detail: unknown = error.response?.data?.detail;
    if (typeof detail === 'string') return detail;
  }
  return fallback;
}

export function notifyError(error: unknown, fallback: string): string {
  const message = getErrorMessage(error, fallback);
  toast.error(message);
  return message;
}
