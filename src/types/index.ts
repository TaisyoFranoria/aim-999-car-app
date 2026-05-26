export interface FuelRecord {
  id?: number
  date: string
  odometerKm: number
  liters: number
  pricePerLiter: number
  station?: string
  note?: string
  fuelEfficiency?: number
}

export interface ChecklistTemplate {
  id?: number
  name: string
  category: 'travel' | 'camp'
  items: ChecklistItem[]
}

export interface ChecklistItem {
  id: string
  label: string
  checked: boolean
}

export interface Trip {
  id?: number
  name: string
  date: string
  templateId?: number
  items: ChecklistItem[]
  note?: string
}

export interface DriveRecord {
  id?: number
  date: string
  placeName: string
  memo?: string
  photoDataUrl?: string
  lat?: number
  lng?: number
}
