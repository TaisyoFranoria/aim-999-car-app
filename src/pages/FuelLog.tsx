import { useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import db from '../db/db'
import type { FuelRecord } from '../types'
import './FuelLog.css'

const emptyForm = (): Omit<FuelRecord, 'id' | 'fuelEfficiency'> => ({
  date: new Date().toISOString().slice(0, 10),
  odometerKm: 0,
  liters: 0,
  pricePerLiter: 0,
  station: '',
  note: '',
})

export default function FuelLog() {
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState(emptyForm)

  const records = useLiveQuery(
    () => db.fuelRecords.orderBy('date').reverse().toArray(),
    []
  )

  const calcEfficiency = (records: FuelRecord[], current: FuelRecord): number | undefined => {
    const sorted = [...records].sort((a, b) => a.date.localeCompare(b.date))
    const idx = sorted.findIndex(r => r.id === current.id)
    if (idx <= 0) return undefined
    const prev = sorted[idx - 1]
    const dist = current.odometerKm - prev.odometerKm
    if (dist <= 0 || current.liters <= 0) return undefined
    return Math.round((dist / current.liters) * 10) / 10
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    await db.fuelRecords.add({
      ...form,
      odometerKm: Number(form.odometerKm),
      liters: Number(form.liters),
      pricePerLiter: Number(form.pricePerLiter),
    })
    setForm(emptyForm())
    setShowForm(false)
  }

  const handleDelete = async (id: number) => {
    if (confirm('この記録を削除しますか？')) {
      await db.fuelRecords.delete(id)
    }
  }

  const chartData: { date: string; efficiency: number }[] = records
    ?.slice()
    .reverse()
    .map((r: FuelRecord, i: number, arr: FuelRecord[]) => {
      if (i === 0) return null
      const prev = arr[i - 1]
      const dist = r.odometerKm - prev.odometerKm
      if (dist <= 0 || r.liters <= 0) return null
      return {
        date: r.date.slice(5),
        efficiency: Math.round((dist / r.liters) * 10) / 10,
      }
    })
    .filter((d): d is { date: string; efficiency: number } => d !== null) ?? []

  const totalCost = records?.reduce((sum: number, r: FuelRecord) => sum + r.liters * r.pricePerLiter, 0) ?? 0
  const avgEfficiency = chartData.length > 0
    ? Math.round(chartData.reduce((s: number, d: { efficiency: number }) => s + d.efficiency, 0) / chartData.length * 10) / 10
    : null

  return (
    <div className="page fuel-log">
      <div className="page-header">
        <h2>燃費記録</h2>
        <button className="btn-primary" onClick={() => setShowForm(true)}>+ 給油</button>
      </div>

      {showForm && (
        <div className="modal-overlay" onClick={() => setShowForm(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h3>給油記録を追加</h3>
            <form onSubmit={handleSubmit}>
              <label>日付<input type="date" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} required /></label>
              <label>ODO (km)<input type="number" value={form.odometerKm || ''} onChange={e => setForm({ ...form, odometerKm: Number(e.target.value) })} required min={0} /></label>
              <label>給油量 (L)<input type="number" step="0.01" value={form.liters || ''} onChange={e => setForm({ ...form, liters: Number(e.target.value) })} required min={0} /></label>
              <label>単価 (円/L)<input type="number" value={form.pricePerLiter || ''} onChange={e => setForm({ ...form, pricePerLiter: Number(e.target.value) })} required min={0} /></label>
              <label>スタンド<input type="text" value={form.station} onChange={e => setForm({ ...form, station: e.target.value })} placeholder="任意" /></label>
              <label>メモ<input type="text" value={form.note} onChange={e => setForm({ ...form, note: e.target.value })} placeholder="任意" /></label>
              <div className="form-actions">
                <button type="button" className="btn-secondary" onClick={() => setShowForm(false)}>キャンセル</button>
                <button type="submit" className="btn-primary">保存</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="stats-row">
        <div className="stat-card">
          <span className="stat-label">平均燃費</span>
          <span className="stat-value">{avgEfficiency ?? '--'} <small>km/L</small></span>
        </div>
        <div className="stat-card">
          <span className="stat-label">累計給油コスト</span>
          <span className="stat-value">¥{totalCost.toLocaleString()}</span>
        </div>
      </div>

      {chartData.length >= 2 && (
        <div className="chart-container">
          <ResponsiveContainer width="100%" height={180}>
            <LineChart data={chartData as any[]}>
              <CartesianGrid strokeDasharray="3 3" stroke="#333" />
              <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#aaa' }} />
              <YAxis tick={{ fontSize: 11, fill: '#aaa' }} domain={['auto', 'auto']} unit="km/L" width={55} />
              <Tooltip
                contentStyle={{ background: '#1e1e2e', border: '1px solid #444', borderRadius: 8 }}
                labelStyle={{ color: '#ccc' }}
                formatter={(v) => [`${v} km/L`, '燃費']}
              />
              <Line type="monotone" dataKey="efficiency" stroke="#e63946" strokeWidth={2} dot={{ r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      <div className="record-list">
        {records?.length === 0 && <p className="empty-msg">給油記録がありません</p>}
        {records?.map((r: FuelRecord) => {
          const sorted = [...(records ?? [])].reverse()
          const efficiency = calcEfficiency(sorted, r)
          return (
            <div key={r.id} className="record-card">
              <div className="record-main">
                <span className="record-date">{r.date}</span>
                <span className="record-efficiency">
                  {efficiency != null ? `${efficiency} km/L` : '---'}
                </span>
              </div>
              <div className="record-sub">
                <span>{r.odometerKm.toLocaleString()} km</span>
                <span>{r.liters} L</span>
                <span>¥{r.pricePerLiter}/L</span>
                {r.station && <span>{r.station}</span>}
              </div>
              {r.note && <div className="record-note">{r.note}</div>}
              <button className="btn-delete" onClick={() => handleDelete(r.id!)}>削除</button>
            </div>
          )
        })}
      </div>
    </div>
  )
}
