import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { User, DummyJsonUsersResponse, DummyJsonUser } from '../../../core/models/user.model';
import { UserAdapter } from './user.adapter';

@Injectable({
  providedIn: 'root'
})
export class UserService {
  private http = inject(HttpClient);

  getUsers(limit: number = 30, skip: number = 0): Observable<{ users: User[]; total: number }> {
    return this.http.get<DummyJsonUsersResponse>(`users?limit=${limit}&skip=${skip}`).pipe(
      map(res => ({
        users: res.users.map(UserAdapter.toDomain),
        total: res.total
      }))
    );
  }

  searchUsers(query: string, limit: number = 30, skip: number = 0): Observable<{ users: User[]; total: number }> {
    return this.http.get<DummyJsonUsersResponse>(`users/search?q=${query}&limit=${limit}&skip=${skip}`).pipe(
      map(res => ({
        users: res.users.map(UserAdapter.toDomain),
        total: res.total
      }))
    );
  }

  filterUsers(key: string, value: string, limit: number = 30, skip: number = 0): Observable<{ users: User[]; total: number }> {
    return this.http.get<DummyJsonUsersResponse>(`users/filter?key=${key}&value=${value}&limit=${limit}&skip=${skip}`).pipe(
      map(res => ({
        users: res.users.map(UserAdapter.toDomain),
        total: res.total
      }))
    );
  }

  getUserById(id: number): Observable<User> {
    return this.http.get<DummyJsonUser>(`users/${id}`).pipe(
      map(UserAdapter.toDomain)
    );
  }

  createUser(user: Partial<User>): Observable<User> {
    const payload = UserAdapter.toApiPayload(user);
    return this.http.post<DummyJsonUser>('users/add', payload).pipe(
      map(UserAdapter.toDomain)
    );
  }

  updateUser(id: number, user: Partial<User>): Observable<User> {
    const payload = UserAdapter.toApiPayload(user);
    return this.http.put<DummyJsonUser>(`users/${id}`, payload).pipe(
      map(UserAdapter.toDomain)
    );
  }

  deleteUser(id: number): Observable<{ id: number; isDeleted: boolean }> {
    return this.http.delete<any>(`users/${id}`).pipe(
      map(res => ({
        id: Number(res.id),
        isDeleted: !!res.isDeleted
      }))
    );
  }
}
