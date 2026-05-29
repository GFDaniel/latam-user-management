export type UserRole = 'admin' | 'user' | 'guest';

export interface User {
  id: number;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  role: UserRole;
  created_at: string;
  updated_at: string;
  active: boolean;
}

export interface CreateUserDTO {
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  role: UserRole;
  active: boolean;
}

export interface UpdateUserDTO {
  username?: string;
  email?: string;
  first_name?: string;
  last_name?: string;
  role?: UserRole;
  active?: boolean;
}

/**
 * Raw data structure returned by the DummyJSON API.
 * Projected in UserAdapter to remove heavy/sensitive fields.
 */
export interface DummyJsonUser {
  id: number | string;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  role: string; // 'admin' | 'moderator' | 'user'
}

/**
 * Standard paginated response from the DummyJSON users endpoint.
 */
export interface DummyJsonUsersResponse {
  users: DummyJsonUser[];
  total: number;
  skip: number;
  limit: number;
}
