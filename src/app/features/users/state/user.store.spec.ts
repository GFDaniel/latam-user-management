import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { UserStore } from './user.store';
import { CreateUserDTO, UpdateUserDTO, User } from '../../../core/models/user.model';
import { baseUrlInterceptor } from '../../../core/interceptors/base-url.interceptor';

describe('UserStore (Mutation Overlay Tests)', () => {
  let store: UserStore;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(
          withInterceptors([baseUrlInterceptor])
        ),
        provideHttpClientTesting(),
        UserStore
      ]
    });

    store = TestBed.inject(UserStore);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
    TestBed.resetTestingModule();
  });

  it('should initialize with default states', () => {
    expect(store.usersList()).toEqual([]);
    expect(store.displayedTotal()).toBe(0);
    expect(store.loading()).toBe(false);
    expect(store.error()).toBeNull();
    expect(store.currentPage()).toBe(1);
  });

  it('should create and prepend a local user with unique negative ID on page 1', () => {
    const newUserDto: CreateUserDTO = {
      username: 'test.user',
      email: 'test@example.com',
      first_name: 'Test',
      last_name: 'User',
      role: 'user',
      active: true
    };

    // Trigger local creation
    store.addUser(newUserDto);

    // Mock the POST endpoint to DummyJSON (simulates add response)
    const req = httpMock.expectOne('https://dummyjson.com/users/add');
    expect(req.request.method).toBe('POST');
    req.flush({
      id: 209, // DummyJSON duplicate response ID
      firstName: 'Test',
      lastName: 'User',
      username: 'test.user',
      email: 'test@example.com',
      role: 'user'
    });

    // Verify local mutation overlay
    const list = store.usersList();
    expect(list.length).toBe(1);
    
    const localUser = list[0];
    expect(localUser.id).toBe(-1); // Duplicate 209 overridden by negative counter
    expect(localUser.username).toBe('test.user');
    expect(localUser.role).toBe('user');
    expect(localUser.active).toBe(true);
    expect(store.displayedTotal()).toBe(1);
  });

  it('should apply in-memory updates on created local users', () => {
    const newUserDto: CreateUserDTO = {
      username: 'local.edit',
      email: 'local@example.com',
      first_name: 'Local',
      last_name: 'User',
      role: 'guest',
      active: true
    };

    // Add local user first
    store.addUser(newUserDto);
    const req = httpMock.expectOne('https://dummyjson.com/users/add');
    req.flush({ id: 209, firstName: 'Local', lastName: 'User', username: 'local.edit', email: 'local@example.com', role: 'moderator' });

    // Verify initial values
    let currentList = store.usersList();
    expect(currentList[0].username).toBe('local.edit');
    expect(currentList[0].role).toBe('guest');

    // Trigger local update
    const updateDto: UpdateUserDTO = {
      username: 'local.modified',
      role: 'admin'
    };
    store.updateUser(-1, updateDto);

    // Verify changes applied
    currentList = store.usersList();
    expect(currentList[0].username).toBe('local.modified');
    expect(currentList[0].role).toBe('admin');
    expect(currentList[0].updated_at).not.toBe(currentList[0].created_at); // updated_at set to browser real timestamp
  });

  it('should remove created local users immediately without calling DELETE endpoint', () => {
    const newUserDto: CreateUserDTO = {
      username: 'local.delete',
      email: 'delete@example.com',
      first_name: 'Delete',
      last_name: 'Me',
      role: 'user',
      active: true
    };

    // Add local user
    store.addUser(newUserDto);
    const req = httpMock.expectOne('https://dummyjson.com/users/add');
    req.flush({ id: 209, firstName: 'Delete', lastName: 'Me', username: 'local.delete', email: 'delete@example.com', role: 'user' });

    expect(store.usersList().length).toBe(1);

    // Trigger deletion (id: -1)
    store.removeUser(-1);

    // Verify it is removed immediately without generating HTTP mocks requests
    expect(store.usersList().length).toBe(0);
    expect(store.displayedTotal()).toBe(0);
  });

  it('should intercept server page lists and apply deletion/editing overlays dynamically', () => {
    // 1. Setup server initial state: simulate loadUsers returned rows
    store.loadUsers();

    const req = httpMock.expectOne('https://dummyjson.com/users?limit=10&skip=0');
    expect(req.request.method).toBe('GET');
    req.flush({
      users: [
        { id: 1, firstName: 'Emily', lastName: 'Johnson', username: 'emilys', email: 'emily@example.com', role: 'admin' },
        { id: 2, firstName: 'Michael', lastName: 'Owais', username: 'michaels', email: 'michael@example.com', role: 'user' }
      ],
      total: 2,
      skip: 0,
      limit: 10
    });

    expect(store.usersList().length).toBe(2);
    expect(store.displayedTotal()).toBe(2);

    // 2. Apply a deletion overlay on server ID 1
    store.removeUser(1);
    
    // Server ID 1 triggers API DELETE mock request
    const deleteReq = httpMock.expectOne('https://dummyjson.com/users/1');
    expect(deleteReq.request.method).toBe('DELETE');
    deleteReq.flush({ id: 1, isDeleted: true });

    // Verify ID 1 excluded globally from computed final lists
    let list = store.usersList();
    expect(list.length).toBe(1);
    expect(list[0].id).toBe(2); // Only Michael remaining
    expect(store.displayedTotal()).toBe(1);

    // 3. Apply an edit overlay on server ID 2
    store.updateUser(2, { username: 'michael.new' });
    const updateReq = httpMock.expectOne('https://dummyjson.com/users/2');
    expect(updateReq.request.method).toBe('PUT');
    updateReq.flush({ id: '2', username: 'michael.new' }); // API returns string id: "2"

    // Verify edits merged correctly on server ID 2
    list = store.usersList();
    expect(list[0].username).toBe('michael.new');
  });
});
