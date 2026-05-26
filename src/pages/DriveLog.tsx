import { useState, useRef } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import db from '../db/db'
import type { DriveRecord } from '../types'
import './DriveLog.css'

const emptyForm = (): Omit<DriveRecord, 'id'> => ({
  date: new Date().toISOString().slice(0, 10),
  placeName: '',
  memo: '',
  photoDataUrl: undefined,
  lat: undefined,
  lng: undefined,
})

export default function DriveLog() {
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState(emptyForm())
  const [locating, setLocating] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  const records = useLiveQuery(
    () => db.driveRecords.orderBy('date').reverse().toArray(),
    []
  )

  const handlePhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = ev => setForm(f => ({ ...f, photoDataUrl: ev.target?.result as string }))
    reader.readAsDataURL(file)
  }

  const handleGPS = () => {
    setLocating(true)
    navigator.geolocation.getCurrentPosition(
      pos => {
        setForm(f => ({ ...f, lat: pos.coords.latitude, lng: pos.coords.longitude }))
        setLocating(false)
      },
      () => {
        alert('位置情報を取得できませんでした')
        setLocating(false)
      }
    )
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    await db.driveRecords.add(form)
    setForm(emptyForm())
    setShowForm(false)
  }

  const handleDelete = async (id: number) => {
    if (confirm('この記録を削除しますか？')) {
      await db.driveRecords.delete(id)
    }
  }

  const openMap = (lat: number, lng: number) => {
    window.open(`https://maps.google.com/maps?q=${lat},${lng}`, '_blank')
  }

  return (
    <div className="page drive-log">
      <div className="page-header">
        <h2>ドライブ記録</h2>
        <button className="btn-primary" onClick={() => setShowForm(true)}>+ 記録</button>
      </div>

      {showForm && (
        <div className="modal-overlay" onClick={() => setShowForm(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h3>ドライブ記録を追加</h3>
            <form onSubmit={handleSubmit}>
              <label>日付<input type="date" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} required /></label>
              <label>場所名<input type="text" value={form.placeName} onChange={e => setForm({ ...form, placeName: e.target.value })} required placeholder="例: 道志の森キャンプ場" /></label>
              <label>メモ<textarea value={form.memo} onChange={e => setForm({ ...form, memo: e.target.value })} rows={3} placeholder="感想・ルートなど" /></label>
              <div className="photo-row">
                <button type="button" className="btn-secondary" onClick={() => fileRef.current?.click()}>
                  📷 写真を選択
                </button>
                <input ref={fileRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handlePhoto} />
                {form.photoDataUrl && <img src={form.photoDataUrl} className="photo-preview" alt="preview" />}
              </div>
              <div className="gps-row">
                <button type="button" className="btn-secondary" onClick={handleGPS} disabled={locating}>
                  {locating ? '取得中...' : '📍 現在地を記録'}
                </button>
                {form.lat && <span className="gps-ok">✓ 位置情報あり</span>}
              </div>
              <div className="form-actions">
                <button type="button" className="btn-secondary" onClick={() => setShowForm(false)}>キャンセル</button>
                <button type="submit" className="btn-primary">保存</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="record-list">
        {records?.length === 0 && <p className="empty-msg">ドライブ記録がありません</p>}
        {records?.map((r: DriveRecord) => (
          <div key={r.id} className="drive-card">
            {r.photoDataUrl && <img src={r.photoDataUrl} className="drive-photo" alt={r.placeName} />}
            <div className="drive-info">
              <div className="drive-header">
                <span className="drive-place">{r.placeName}</span>
                <span className="drive-date">{r.date}</span>
              </div>
              {r.memo && <p className="drive-memo">{r.memo}</p>}
              <div className="drive-footer">
                {r.lat && r.lng && (
                  <button className="btn-map" onClick={() => openMap(r.lat!, r.lng!)}>
                    📍 地図を開く
                  </button>
                )}
                <button className="btn-delete" onClick={() => handleDelete(r.id!)}>削除</button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
