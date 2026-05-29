import { User, DummyJsonUser, UserRole } from '../../../core/models/user.model';

export class UserAdapter {
  /**
   * Transforms a raw DummyJsonUser response into a clean, strictly-typed User domain model.
   * - Filters out sensitive/unnecessary data (passwords, ssn, bank info).
   * - Coerces string IDs to numbers to ensure robust lookups.
   * - Normalizes DummyJSON roles ('moderator' -> 'guest') to match the challenge schema.
   * - Synthesizes deterministic stable timestamps based on the ID to ensure visual stability.
   */
  static toDomain(raw: DummyJsonUser): User {
    const numericId = Number(raw.id);

    // Strict role mapping: 'admin' | 'moderator' | 'user' -> 'admin' | 'user' | 'guest'
    let domainRole: UserRole = 'guest';
    if (raw.role === 'admin') {
      domainRole = 'admin';
    } else if (raw.role === 'user') {
      domainRole = 'user';
    } else if (raw.role === 'moderator') {
      domainRole = 'guest';
    }

    // Generate deterministic dates using a stable offset based on the ID
    const stableDaysOffset = Math.abs(numericId) % 365;
    const createdAtDate = new Date(2025, 0, 1 + stableDaysOffset);
    const createdAtIso = createdAtDate.toISOString();

    // Derived active state: stable but varied
    const active = Math.abs(numericId) % 2 !== 0;

    return {
      id: numericId,
      username: raw.username,
      email: raw.email,
      first_name: raw.firstName || '',
      last_name: raw.lastName || '',
      role: domainRole,
      created_at: createdAtIso,
      updated_at: createdAtIso,
      active
    };
  }

  /**
   * Map domain objects or partial objects back to DummyJSON camelCase API requests.
   */
  static toApiPayload(domain: Partial<User>): any {
    const payload: any = {};
    if (domain.username !== undefined) payload.username = domain.username;
    if (domain.email !== undefined) payload.email = domain.email;
    if (domain.first_name !== undefined) payload.firstName = domain.first_name;
    if (domain.last_name !== undefined) payload.lastName = domain.last_name;
    
    // Map role back (guest maps to moderator in DummyJSON schema)
    if (domain.role !== undefined) {
      payload.role = UserAdapter.toApiRole(domain.role);
    }
    
    return payload;
  }

  /**
   * Translates client-side Domain roles to raw DummyJSON API roles.
   */
  static toApiRole(role: UserRole): string {
    return role === 'guest' ? 'moderator' : role;
  }
}
