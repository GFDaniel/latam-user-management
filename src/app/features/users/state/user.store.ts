import { Injectable, inject, signal, computed } from '@angular/core';
import { UserService } from '../data/user.service';
import { User, UserRole, CreateUserDTO, UpdateUserDTO } from '../../../core/models/user.model';
import { UserAdapter } from '../data/user.adapter';
import { NotificationService } from '../../../core/services/notification.service';
import { LoggerService } from '../../../core/services/logger.service';

@Injectable({
  providedIn: 'root'
})
export class UserStore {
  private userService = inject(UserService);
  private notifier = inject(NotificationService);
  private logger = inject(LoggerService);

  // Raw server pagination state signals
  private usersSignal = signal<User[]>([]);
  private totalSignal = signal<number>(0);
  
  // Visual states
  readonly loading = signal<boolean>(false);
  readonly error = signal<string | null>(null);

  // Query parameter filters
  readonly searchQuery = signal<string>('');
  readonly selectedRole = signal<UserRole | 'all'>('all');
  readonly selectedActive = signal<'all' | 'active' | 'inactive'>('all');
  readonly currentPage = signal<number>(1);
  readonly pageSize = signal<number>(10);

  // Local Mutation Overlay signals
  private createdUsersSignal = signal<Map<number, User>>(new Map());
  private editedUsersSignal = signal<Map<number, Partial<User>>>(new Map());
  private deletedUsersSignal = signal<Map<number, User>>(new Map());

  // Negative counter for secure local unique IDs (prevents DummyJSON id: 209 collisions)
  private nextLocalId = -1;

  /**
   * Final processed users list merging server paginated data with local overlay mutations.
   */
  readonly usersList = computed(() => {
    const serverUsers = this.usersSignal();
    const edits = this.editedUsersSignal();
    const deletedMap = this.deletedUsersSignal();
    const localsMap = this.createdUsersSignal();
    
    const search = this.searchQuery().toLowerCase().trim();
    const role = this.selectedRole();
    const activeFilter = this.selectedActive();
    const page = this.currentPage();
    const size = this.pageSize();

    // 1. Process server users with edits, deletions, and client-side filters
    const processedServerUsers = serverUsers
      .map(user => {
        if (edits.has(user.id)) {
          return { ...user, ...edits.get(user.id) } as User;
        }
        return user;
      })
      .filter(user => !deletedMap.has(user.id))
      .filter(user => {
        // Client-side active status filter (applied on server users as well)
        if (activeFilter !== 'all') {
          const isActive = activeFilter === 'active';
          if (user.active !== isActive) return false;
        }

        // Client-side role filter (applied on server users - supports combined Search + Role)
        if (role !== 'all' && user.role !== role) {
          return false;
        }

        return true;
      });

    // 2. Filter local created users against current active filters
    const filteredLocals = Array.from(localsMap.values()).filter(user => {
      if (search) {
        const matchesSearch = 
          user.username.toLowerCase().includes(search) ||
          user.first_name.toLowerCase().includes(search) ||
          user.last_name.toLowerCase().includes(search) ||
          user.email.toLowerCase().includes(search);
        if (!matchesSearch) return false;
      }

      if (role !== 'all' && user.role !== role) {
        return false;
      }

      if (activeFilter !== 'all') {
        const isActive = activeFilter === 'active';
        if (user.active !== isActive) return false;
      }

      return true;
    });

    // 3. Paging merger: local created users are injected at the top of Page 1
    if (page === 1) {
      return [...filteredLocals, ...processedServerUsers].slice(0, size);
    } else {
      // Adjust offset calculations for subsequent pages due to local prepended elements
      const localCount = filteredLocals.length;
      const skip = (page - 1) * size - localCount;
      if (skip < 0) {
        // Elements from page 1 still overflow to page 2
        return processedServerUsers.slice(0, size + skip);
      }
      return processedServerUsers.slice(skip, skip + size);
    }
  });

  /**
   * The calculated total user count combining active server count and filtered local creations.
   */
  readonly displayedTotal = computed(() => {
    const serverTotal = this.totalSignal();
    const deletedMap = this.deletedUsersSignal();
    const localsMap = this.createdUsersSignal();
    
    const search = this.searchQuery().toLowerCase().trim();
    const role = this.selectedRole();
    const activeFilter = this.selectedActive();

    const matchingLocalsCount = Array.from(localsMap.values()).filter(user => {
      if (search) {
        const matchesSearch = 
          user.username.toLowerCase().includes(search) ||
          user.first_name.toLowerCase().includes(search) ||
          user.last_name.toLowerCase().includes(search) ||
          user.email.toLowerCase().includes(search);
        if (!matchesSearch) return false;
      }
      if (role !== 'all' && user.role !== role) return false;
      if (activeFilter !== 'all') {
        const isActive = activeFilter === 'active';
        if (user.active !== isActive) return false;
      }
      return true;
    }).length;

    // Exclude deleted items that correspond to actual server IDs and match current filters (prevents page mismatches)
    const serverDeletesCount = Array.from(deletedMap.values()).filter(user => {
      if (user.id <= 0) return false;
      if (role !== 'all' && user.role !== role) return false;
      if (activeFilter !== 'all') {
        const isActive = activeFilter === 'active';
        if (user.active !== isActive) return false;
      }
      return true;
    }).length;

    return Math.max(0, serverTotal + matchingLocalsCount - serverDeletesCount);
  });

  /**
   * Dynamic helper for pagination navigation bounds.
   */
  readonly totalPages = computed(() => {
    return Math.ceil(this.displayedTotal() / this.pageSize());
  });

  /**
   * Fetch users from DummyJSON. Selects the appropriate endpoint:
   * - If search is active -> searchUsers()
   * - If role is active (no search) -> filterUsers()
   * - Default -> getUsers()
   */
  loadUsers(): void {
    this.loading.set(true);
    this.error.set(null);

    const page = this.currentPage();
    const size = this.pageSize();
    const search = this.searchQuery().trim();
    const role = this.selectedRole();
    
    // Skip calculations based on page
    const skip = (page - 1) * size;

    let fetchObservable$;

    if (search) {
      this.logger.log(`Fetching search results for query: "${search}"`);
      fetchObservable$ = this.userService.searchUsers(search, size, skip);
    } else if (role !== 'all') {
      const apiRole = UserAdapter.toApiRole(role);
      this.logger.log(`Filtering users by role: "${apiRole}"`);
      fetchObservable$ = this.userService.filterUsers('role', apiRole, size, skip);
    } else {
      this.logger.log(`Fetching standard user page: skip=${skip}, limit=${size}`);
      fetchObservable$ = this.userService.getUsers(size, skip);
    }

    fetchObservable$.subscribe({
      next: (res) => {
        this.usersSignal.set(res.users);
        this.totalSignal.set(res.total);
        this.loading.set(false);
      },
      error: (err) => {
        this.logger.error('Failed to load users from API', err);
        this.error.set('No se pudo establecer conexión con el servidor.');
        this.loading.set(false);
      }
    });
  }

  setSearch(query: string): void {
    this.searchQuery.set(query);
    this.currentPage.set(1); // Reset to page 1
    this.loadUsers();
  }

  setRole(role: UserRole | 'all'): void {
    this.selectedRole.set(role);
    this.currentPage.set(1); // Reset to page 1
    this.loadUsers();
  }

  setActive(active: 'all' | 'active' | 'inactive'): void {
    this.selectedActive.set(active);
    this.currentPage.set(1); // Client-side filters only, reset page
  }

  setPage(page: number): void {
    if (page >= 1 && page <= this.totalPages()) {
      this.currentPage.set(page);
      this.loadUsers();
    }
  }

  /**
   * Simulates adding a new user.
   * - Performs POST to DummyJSON (simulated).
   * - Overrides the duplicate server ID (209) with a unique negative local ID.
   * - Merges it into the local Map to persist for the session.
   */
  addUser(dto: CreateUserDTO): void {
    this.loading.set(true);
    
    // Inject deterministic timestamps in mapped data
    const localId = this.nextLocalId--;
    const stableDaysOffset = Math.abs(localId) % 365;
    const stableDate = new Date(2025, 0, 1 + stableDaysOffset).toISOString();

    const localUser: User = {
      id: localId,
      username: dto.username,
      email: dto.email,
      first_name: dto.first_name,
      last_name: dto.last_name,
      role: dto.role,
      active: dto.active,
      created_at: stableDate,
      updated_at: stableDate
    };

    this.userService.createUser(localUser).subscribe({
      next: () => {
        // Save the unique localUser in our Map instead of the server's returned 209
        this.createdUsersSignal.update(map => {
          const newMap = new Map(map);
          newMap.set(localId, localUser);
          return newMap;
        });

        this.notifier.showSuccess(`Usuario @${dto.username} creado exitosamente.`);
        this.loading.set(false);
      },
      error: (err) => {
        this.logger.error('Failed to create user', err);
        this.loading.set(false);
      }
    });
  }

  /**
   * Simulates updating a user.
   * - Performs PUT/PATCH to DummyJSON if server ID (>0).
   * - Persists edits locally by merging fields into editedUsers Map.
   */
  updateUser(id: number, dto: UpdateUserDTO): void {
    this.loading.set(true);
    
    // Locate original to calculate stable timestamp updates
    const edits = this.editedUsersSignal();
    const createdMap = this.createdUsersSignal();
    const serverUsers = this.usersSignal();

    let originalUser: User | undefined;
    if (id < 0) {
      originalUser = createdMap.get(id);
    } else {
      originalUser = serverUsers.find(u => u.id === id);
      if (edits.has(id)) {
        originalUser = { ...originalUser, ...edits.get(id) } as User;
      }
    }

    const updatedUserFields: Partial<User> = {
      ...dto,
      updated_at: new Date().toISOString() // Real Browser Timestamp only on edit!
    };

    const performLocalStoreUpdate = () => {
      if (id < 0) {
        // Edit in created list directly
        this.createdUsersSignal.update(map => {
          const newMap = new Map(map);
          const existing = newMap.get(id);
          if (existing) {
            newMap.set(id, { ...existing, ...updatedUserFields } as User);
          }
          return newMap;
        });
      } else {
        // Edit in edited overlay Map
        this.editedUsersSignal.update(map => {
          const newMap = new Map(map);
          const existing = newMap.get(id) || {};
          newMap.set(id, { ...existing, ...updatedUserFields });
          return newMap;
        });
      }
      
      this.notifier.showSuccess('Usuario actualizado con éxito.');
      this.loading.set(false);
    };

    if (id < 0) {
      // Local only, no API request
      performLocalStoreUpdate();
    } else {
      // Server-side user, call API
      this.userService.updateUser(id, updatedUserFields).subscribe({
        next: () => {
          performLocalStoreUpdate();
        },
        error: (err) => {
          this.logger.error(`Failed to update user ${id}`, err);
          this.loading.set(false);
        }
      });
    }
  }

  /**
   * Simulates deactivating or deleting a user.
   * - Performs DELETE request if server ID (>0).
   * - Saves ID inside deletedUserIds Set to filter out globally.
   */
  removeUser(id: number): void {
    this.loading.set(true);

    const performLocalDelete = () => {
      if (id < 0) {
        // Remove directly from local creations
        this.createdUsersSignal.update(map => {
          const newMap = new Map(map);
          newMap.delete(id);
          return newMap;
        });
      } else {
        // Add to deleted overlay Map
        const serverUser = this.usersSignal().find(u => u.id === id);
        this.deletedUsersSignal.update(map => {
          const newMap = new Map(map);
          if (serverUser) {
            newMap.set(id, serverUser);
          } else {
            newMap.set(id, { id, role: 'user', active: true } as User);
          }
          return newMap;
        });
      }
      
      this.notifier.showSuccess('Usuario eliminado permanentemente.');
      this.loading.set(false);
    };

    if (id < 0) {
      performLocalDelete();
    } else {
      this.userService.deleteUser(id).subscribe({
        next: () => {
          performLocalDelete();
        },
        error: (err) => {
          this.logger.error(`Failed to delete user ${id}`, err);
          this.loading.set(false);
        }
      });
    }
  }
}
