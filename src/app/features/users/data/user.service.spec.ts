import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { UserService } from './user.service';
import { baseUrlInterceptor } from '../../../core/interceptors/base-url.interceptor';
import { User } from '../../../core/models/user.model';

describe('UserService', () => {
  let service: UserService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(
          withInterceptors([baseUrlInterceptor])
        ),
        provideHttpClientTesting(),
        UserService
      ]
    });

    service = TestBed.inject(UserService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
    TestBed.resetTestingModule();
  });

  it('should fetch list and map raw users to clean domain models', () => {
    service.getUsers(2, 0).subscribe(res => {
      expect(res.users.length).toBe(2);
      expect(res.total).toBe(2);
      
      const u1 = res.users[0];
      expect(u1.id).toBe(1);
      expect(u1.first_name).toBe('Emily'); // camelCase mapped to snake_case
      expect(u1.role).toBe('admin');
      
      const u2 = res.users[1];
      expect(u2.id).toBe(2);
      expect(u2.role).toBe('guest'); // moderator normalizer to guest!
    });

    const req = httpMock.expectOne('https://dummyjson.com/users?limit=2&skip=0');
    expect(req.request.method).toBe('GET');
    req.flush({
      users: [
        { id: 1, firstName: 'Emily', lastName: 'Johnson', username: 'emilys', email: 'emily@example.com', role: 'admin' },
        { id: 2, firstName: 'Michael', lastName: 'Owais', username: 'michaels', email: 'michael@example.com', role: 'moderator' }
      ],
      total: 2,
      skip: 0,
      limit: 2
    });
  });

  it('should fetch search queries using search endpoint', () => {
    service.searchUsers('John', 5, 0).subscribe(res => {
      expect(res.users.length).toBe(1);
      expect(res.users[0].username).toBe('emilys');
    });

    const req = httpMock.expectOne('https://dummyjson.com/users/search?q=John&limit=5&skip=0');
    expect(req.request.method).toBe('GET');
    req.flush({
      users: [
        { id: 1, firstName: 'Emily', lastName: 'Johnson', username: 'emilys', email: 'emily@example.com', role: 'admin' }
      ],
      total: 1,
      skip: 0,
      limit: 5
    });
  });

  it('should post correct camelCase payloads when creating a user', () => {
    const newUser: Partial<User> = {
      username: 'new.user',
      first_name: 'New',
      last_name: 'User',
      role: 'guest'
    };

    service.createUser(newUser).subscribe(user => {
      expect(user.id).toBe(209);
      expect(user.first_name).toBe('New');
      expect(user.role).toBe('guest');
    });

    const req = httpMock.expectOne('https://dummyjson.com/users/add');
    expect(req.request.method).toBe('POST');
    
    // Verify camelCase payload mapping
    expect(req.request.body).toEqual({
      username: 'new.user',
      firstName: 'New',
      lastName: 'User',
      role: 'moderator' // mapped back from guest
    });

    req.flush({
      id: 209,
      firstName: 'New',
      lastName: 'User',
      username: 'new.user',
      email: 'new@example.com',
      role: 'moderator'
    });
  });
});
