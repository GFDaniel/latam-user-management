import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { errorInterceptor } from './error.interceptor';
import { NotificationService } from '../services/notification.service';
import { LoggerService } from '../services/logger.service';

describe('ErrorInterceptor', () => {
  let http: HttpClient;
  let httpMock: HttpTestingController;
  let notificationSpy: { showError: any };
  let loggerSpy: { error: any };

  beforeEach(() => {
    notificationSpy = {
      showError: vi.fn()
    };
    loggerSpy = {
      error: vi.fn()
    };

    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(
          withInterceptors([errorInterceptor])
        ),
        provideHttpClientTesting(),
        { provide: NotificationService, useValue: notificationSpy },
        { provide: LoggerService, useValue: loggerSpy }
      ]
    });

    http = TestBed.inject(HttpClient);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should intercept 404 status and trigger contextual toast notification', () => {
    http.get('/test-endpoint').subscribe({
      next: () => expect.fail('Should have failed with 404 error'),
      error: (err) => {
        expect(err.status).toBe(404);
        expect(notificationSpy.showError).toHaveBeenCalledWith('El recurso solicitado no fue encontrado.');
        expect(loggerSpy.error).toHaveBeenCalled();
      }
    });

    const req = httpMock.expectOne('/test-endpoint');
    req.flush('Not Found', { status: 404, statusText: 'Not Found' });
  });

  it('should intercept 500 status and trigger internal server error toast', () => {
    http.get('/test-server-error').subscribe({
      next: () => expect.fail('Should have failed with 500 error'),
      error: (err) => {
        expect(err.status).toBe(500);
        expect(notificationSpy.showError).toHaveBeenCalledWith('Error del servidor. Intente de nuevo más tarde.');
      }
    });

    const req = httpMock.expectOne('/test-server-error');
    req.flush('Internal Server Error', { status: 500, statusText: 'Server Error' });
  });
});
