import { Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class LoggerService {
  private isProduction = environment.production;

  log(message: string, ...optionalParams: any[]): void {
    if (!this.isProduction) {
      console.log(`[LOG]: ${message}`, ...optionalParams);
    }
  }

  warn(message: string, ...optionalParams: any[]): void {
    if (!this.isProduction) {
      console.warn(`[WARN]: ${message}`, ...optionalParams);
    }
  }

  error(message: string, ...optionalParams: any[]): void {
    // Errors are logged even in production for analytics, but with custom styling
    console.error(`[ERROR]: ${message}`, ...optionalParams);
  }
}
