import Dexie, { type EntityTable } from 'dexie'
import type { FuelRecord, Trip, DriveRecord, ChecklistTemplate } from '../types'

const db = new Dexie('Aim999CarApp') as Dexie & {
  fuelRecords: EntityTable<FuelRecord, 'id'>
  trips: EntityTable<Trip, 'id'>
  driveRecords: EntityTable<DriveRecord, 'id'>
  checklistTemplates: EntityTable<ChecklistTemplate, 'id'>
}

db.version(1).stores({
  fuelRecords: '++id, date',
  trips: '++id, date',
  driveRecords: '++id, date',
  checklistTemplates: '++id, category',
})

export default db
