import Database from 'better-sqlite3';
import path from 'path';
import { UserRole } from './types';

const db = new Database(path.join(__dirname, '../database.sqlite'));
db.pragma('journal_mode = WAL');

// Initialize database schema
export function initializeDatabase() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      role TEXT NOT NULL,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS services (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      description TEXT,
      price REAL NOT NULL,
      duration_minutes INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS bookings (
      id TEXT PRIMARY KEY,
      customer_id TEXT NOT NULL,
      provider_id TEXT,
      service_id TEXT NOT NULL,
      status TEXT NOT NULL,
      scheduled_time TEXT NOT NULL,
      address TEXT NOT NULL,
      notes TEXT,
      retry_count INTEGER DEFAULT 0,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (customer_id) REFERENCES users(id),
      FOREIGN KEY (provider_id) REFERENCES users(id),
      FOREIGN KEY (service_id) REFERENCES services(id)
    );

    CREATE TABLE IF NOT EXISTS booking_events (
      id TEXT PRIMARY KEY,
      booking_id TEXT NOT NULL,
      event_type TEXT NOT NULL,
      actor_id TEXT,
      from_status TEXT,
      to_status TEXT,
      metadata TEXT,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (booking_id) REFERENCES bookings(id),
      FOREIGN KEY (actor_id) REFERENCES users(id)
    );

    CREATE INDEX IF NOT EXISTS idx_bookings_status ON bookings(status);
    CREATE INDEX IF NOT EXISTS idx_bookings_customer ON bookings(customer_id);
    CREATE INDEX IF NOT EXISTS idx_bookings_provider ON bookings(provider_id);
    CREATE INDEX IF NOT EXISTS idx_events_booking ON booking_events(booking_id);
  `);

  // Seed initial data if tables are empty
  const userCount = db.prepare('SELECT COUNT(*) as count FROM users').get() as { count: number };
  
  if (userCount.count === 0) {
    seedInitialData();
  }
}

function seedInitialData() {
  const insertUser = db.prepare(`
    INSERT INTO users (id, email, name, role) VALUES (?, ?, ?, ?)
  `);

  const insertService = db.prepare(`
    INSERT INTO services (id, name, description, price, duration_minutes) VALUES (?, ?, ?, ?, ?)
  `);

  // Seed users
  insertUser.run('customer-1', 'customer1@example.com', 'Customer 1', UserRole.CUSTOMER);
  insertUser.run('customer-2', 'customer2@example.com', 'Customer 2', UserRole.CUSTOMER);
  insertUser.run('provider-1', 'provider1@service.com', 'Provider 1', UserRole.PROVIDER);
  insertUser.run('provider-2', 'provider2@service.com', 'Provider 2', UserRole.PROVIDER);
  insertUser.run('provider-3', 'provider3@service.com', 'Provider 3', UserRole.PROVIDER);
  insertUser.run('admin-1', 'admin@cleanfanatics.com', 'Admin', UserRole.ADMIN);

  // Seed services
  insertService.run('service-1', 'House Cleaning', 'Complete house cleaning service', 100, 120);
  insertService.run('service-2', 'Deep Cleaning', 'Intensive deep cleaning service', 200, 240);
  insertService.run('service-3', 'Carpet Cleaning', 'Professional carpet cleaning', 75, 90);
  insertService.run('service-4', 'Window Cleaning', 'Interior and exterior window cleaning', 60, 60);
  insertService.run('service-5', 'Move-in/Move-out Cleaning', 'Thorough cleaning for moving', 150, 180);

  console.log('✓ Database seeded with initial data');
}

export default db;
