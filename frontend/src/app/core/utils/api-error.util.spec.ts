import { HttpErrorResponse } from '@angular/common/http';
import { extractApiErrorMessage } from './api-error.util';

describe('api-error.util', () => {
  it('formats unreachable server (status 0) clearly', () => {
    const err = new HttpErrorResponse({ status: 0, statusText: 'Unknown Error' });
    const msg = extractApiErrorMessage(err);
    expect(msg).toContain('Cannot reach the backend server');
  });

  it('includes remaining due when backend returns { message, due }', () => {
    const err = new HttpErrorResponse({
      status: 400,
      error: { message: 'Payment amount cannot exceed the remaining due.', due: 500 },
    });
    const msg = extractApiErrorMessage(err);
    expect(msg).toContain('Payment amount cannot exceed the remaining due.');
    expect(msg).toContain('৳ 500');
  });

  it('formats ASP.NET ValidationProblemDetails errors object', () => {
    const err = new HttpErrorResponse({
      status: 400,
      error: {
        title: 'One or more validation errors occurred.',
        errors: {
          Email: ['The Email field is not a valid e-mail address.'],
        },
      },
    });
    const msg = extractApiErrorMessage(err);
    expect(msg).toContain('Email: The Email field is not a valid e-mail address.');
  });

  it('returns friendly conflict message for 409 without body', () => {
    const err = new HttpErrorResponse({ status: 409, statusText: 'Conflict' });
    expect(extractApiErrorMessage(err)).toContain('409');
  });
});
