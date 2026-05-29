import { HttpInterceptorFn } from '@angular/common/http';
import { environment } from '../../../environments/environment';

export const baseUrlInterceptor: HttpInterceptorFn = (req, next) => {
  const apiUrl = environment.apiUrl;
  
  // Skip modifying absolute or assets/local file requests
  if (
    req.url.startsWith('http://') || 
    req.url.startsWith('https://') || 
    req.url.startsWith('./') || 
    req.url.startsWith('assets/')
  ) {
    return next(req);
  }
  
  const modifiedReq = req.clone({
    url: `${apiUrl.replace(/\/$/, '')}/${req.url.replace(/^\//, '')}`
  });
  
  return next(modifiedReq);
};
