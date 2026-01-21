import express, { Request, Response } from 'express';
import db from '../database';
import { User, UserRole } from '../types';

export const userRoutes = express.Router();

// Get all users
userRoutes.get('/', (req: Request, res: Response) => {
  try {
    const { role } = req.query;
    let stmt;
    let users;

    if (role) {
      stmt = db.prepare('SELECT * FROM users WHERE role = ? ORDER BY name');
      users = stmt.all(role);
    } else {
      stmt = db.prepare('SELECT * FROM users ORDER BY name');
      users = stmt.all();
    }

    res.json(users);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

// Get user by ID
userRoutes.get('/:id', (req: Request, res: Response) => {
  try {
    const stmt = db.prepare('SELECT * FROM users WHERE id = ?');
    const user = stmt.get(req.params.id) as User | undefined;

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json(user);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

// Get providers
userRoutes.get('/providers/available', (req: Request, res: Response) => {
  try {
    const stmt = db.prepare('SELECT * FROM users WHERE role = ? ORDER BY name');
    const providers = stmt.all(UserRole.PROVIDER);
    res.json(providers);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});
