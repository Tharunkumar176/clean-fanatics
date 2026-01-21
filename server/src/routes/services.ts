import express, { Request, Response } from 'express';
import db from '../database';
import { Service } from '../types';

export const serviceRoutes = express.Router();

// Get all services
serviceRoutes.get('/', (req: Request, res: Response) => {
  try {
    const stmt = db.prepare('SELECT * FROM services ORDER BY name');
    const services = stmt.all();
    res.json(services);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

// Get service by ID
serviceRoutes.get('/:id', (req: Request, res: Response) => {
  try {
    const stmt = db.prepare('SELECT * FROM services WHERE id = ?');
    const service = stmt.get(req.params.id) as Service | undefined;

    if (!service) {
      return res.status(404).json({ error: 'Service not found' });
    }

    res.json(service);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});
