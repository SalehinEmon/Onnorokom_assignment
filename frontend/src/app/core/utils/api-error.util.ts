import { HttpErrorResponse } from '@angular/common/http';

interface ValidationErrorBody {
  message?: string;
  title?: string;
  due?: number;
  errors?: Record<string, string[]>;
}

export function extractApiErrorMessage(
  err: unknown,
  fallback = 'Request failed. Please try again. · অনুরোধ ব্যর্থ হয়েছে, আবার চেষ্টা করুন।'
): string {
  if (!(err instanceof HttpErrorResponse)) {
    if (err instanceof Error && err.message) {
      return err.message;
    }
    return fallback;
  }

  if (err.status === 0) {
    return 'Cannot reach the backend server. Please verify the API is running and check your backend URL settings. · সার্ভারের সাথে সংযোগ করা যাচ্ছে না। ব্যাকএন্ড চালু আছে কিনা দেখুন।';
  }

  const body = err.error as ValidationErrorBody | string | null | undefined;

  if (typeof body === 'string' && body.trim().length > 0) {
    return body.trim();
  }

  if (body && typeof body === 'object') {
    if (body.errors && typeof body.errors === 'object') {
      const details = Object.entries(body.errors)
        .flatMap(([field, messages]) => (messages ?? []).map((m) => `${field}: ${m}`))
        .filter((m) => m.length > 0);
      if (details.length > 0) {
        return details.join(' | ');
      }
    }

    if (body.message && body.message.trim().length > 0) {
      if (typeof body.due === 'number') {
        return `${body.message} (Remaining due · বকেয়া: ৳ ${body.due})`;
      }
      return body.message;
    }

    if (body.title && body.title.trim().length > 0) {
      return body.title;
    }
  }

  switch (err.status) {
    case 400:
      return 'Invalid input or request rejected (400). · ভুল তথ্য দেওয়া হয়েছে।';
    case 404:
      return 'Requested record was not found (404). · তথ্যটি খুঁজে পাওয়া যায়নি।';
    case 409:
      return 'Action conflicts with existing state (409), such as a duplicate code or already reversed payment. · এই কাজটি ইতিমধ্যে করা হয়েছে বা কোড আগে থেকেই আছে।';
    case 422:
      return 'Business rule validation failed (422). · নিয়ম অনুযায়ী এই পরিমাণ গ্রহণযোগ্য নয়।';
    default:
      if (err.status >= 500) {
        return `Server error (${err.status}). Please try again or contact support. · সার্ভারে সমস্যা হয়েছে (${err.status})।`;
      }
      return fallback;
  }
}
