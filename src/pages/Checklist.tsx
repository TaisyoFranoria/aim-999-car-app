import { useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import db from '../db/db'
import type { ChecklistItem } from '../types'
import './Checklist.css'

const TRAVEL_TEMPLATE: ChecklistItem[] = [
  { id: 't1', label: '財布・現金', checked: false },
  { id: 't2', label: 'クレジットカード', checked: false },
  { id: 't3', label: '運転免許証', checked: false },
  { id: 't4', label: 'スマートフォン・充電器', checked: false },
  { id: 't5', label: 'モバイルバッテリー', checked: false },
  { id: 't6', label: '着替え', checked: false },
  { id: 't7', label: '洗面用具', checked: false },
  { id: 't8', label: '常備薬', checked: false },
  { id: 't9', label: '保険証', checked: false },
  { id: 't10', label: 'カメラ・充電器', checked: false },
]

const CAMP_TEMPLATE: ChecklistItem[] = [
  { id: 'c1', label: 'テント', checked: false },
  { id: 'c2', label: 'シュラフ（寝袋）', checked: false },
  { id: 'c3', label: 'マット・グランドシート', checked: false },
  { id: 'c4', label: 'バーナー・ガス缶', checked: false },
  { id: 'c5', label: 'クッカー・食器', checked: false },
  { id: 'c6', label: '食材・調味料', checked: false },
  { id: 'c7', label: 'クーラーボックス', checked: false },
  { id: 'c8', label: 'ランタン・懐中電灯', checked: false },
  { id: 'c9', label: 'テーブル・チェア', checked: false },
  { id: 'c10', label: 'タープ', checked: false },
  { id: 'c11', label: 'ペグ・ハンマー', checked: false },
  { id: 'c12', label: 'ゴミ袋', checked: false },
  { id: 'c13', label: '虫除けスプレー', checked: false },
  { id: 'c14', label: '救急セット', checked: false },
  { id: 'c15', label: '財布・現金', checked: false },
  { id: 'c16', label: 'スマートフォン・充電器', checked: false },
  { id: 'c17', label: '着替え', checked: false },
]

export default function Checklist() {
  const [view, setView] = useState<'list' | 'new' | 'detail'>('list')
  const [selectedId, setSelectedId] = useState<number | null>(null)
  const [newName, setNewName] = useState('')
  const [newCategory, setNewCategory] = useState<'travel' | 'camp'>('travel')
  const [newItem, setNewItem] = useState('')

  const trips = useLiveQuery(() => db.trips.orderBy('date').reverse().toArray(), [])
  const selectedTrip = useLiveQuery(
    () => selectedId != null ? db.trips.get(selectedId) : undefined,
    [selectedId]
  )

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    const template = newCategory === 'travel' ? TRAVEL_TEMPLATE : CAMP_TEMPLATE
    const id = await db.trips.add({
      name: newName,
      date: new Date().toISOString().slice(0, 10),
      items: template.map(item => ({ ...item, id: crypto.randomUUID() })),
    })
    setSelectedId(id as number)
    setView('detail')
    setNewName('')
  }

  const handleToggle = async (itemId: string) => {
    if (!selectedTrip) return
    const updated = selectedTrip.items.map(item =>
      item.id === itemId ? { ...item, checked: !item.checked } : item
    )
    await db.trips.update(selectedTrip.id!, { items: updated })
  }

  const handleAddItem = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedTrip || !newItem.trim()) return
    const updated = [
      ...selectedTrip.items,
      { id: crypto.randomUUID(), label: newItem.trim(), checked: false },
    ]
    await db.trips.update(selectedTrip.id!, { items: updated })
    setNewItem('')
  }

  const handleDeleteItem = async (itemId: string) => {
    if (!selectedTrip) return
    const updated = selectedTrip.items.filter(item => item.id !== itemId)
    await db.trips.update(selectedTrip.id!, { items: updated })
  }

  const handleDeleteTrip = async (id: number) => {
    if (confirm('この旅行を削除しますか？')) {
      await db.trips.delete(id)
      setView('list')
      setSelectedId(null)
    }
  }

  const checkedCount = selectedTrip?.items.filter((i: ChecklistItem) => i.checked).length ?? 0
  const totalCount = selectedTrip?.items.length ?? 0

  if (view === 'new') {
    return (
      <div className="page checklist">
        <div className="page-header">
          <button className="btn-back" onClick={() => setView('list')}>← 戻る</button>
          <h2>新しい旅行</h2>
        </div>
        <form className="new-trip-form" onSubmit={handleCreate}>
          <label>旅行名
            <input type="text" value={newName} onChange={e => setNewName(e.target.value)} required placeholder="例: 富士山キャンプ" />
          </label>
          <label>テンプレート</label>
          <div className="category-select">
            <button type="button" className={newCategory === 'travel' ? 'active' : ''} onClick={() => setNewCategory('travel')}>
              🗺️ 旅行
            </button>
            <button type="button" className={newCategory === 'camp' ? 'active' : ''} onClick={() => setNewCategory('camp')}>
              ⛺ キャンプ
            </button>
          </div>
          <div className="form-actions">
            <button type="button" className="btn-secondary" onClick={() => setView('list')}>キャンセル</button>
            <button type="submit" className="btn-primary">作成</button>
          </div>
        </form>
      </div>
    )
  }

  if (view === 'detail' && selectedTrip) {
    return (
      <div className="page checklist">
        <div className="page-header">
          <button className="btn-back" onClick={() => setView('list')}>← 戻る</button>
          <h2>{selectedTrip.name}</h2>
          <button className="btn-danger-sm" onClick={() => handleDeleteTrip(selectedTrip.id!)}>削除</button>
        </div>
        <div className="progress-bar-wrap">
          <div className="progress-bar" style={{ width: `${totalCount > 0 ? (checkedCount / totalCount) * 100 : 0}%` }} />
          <span>{checkedCount} / {totalCount}</span>
        </div>
        <ul className="checklist-items">
          {selectedTrip.items.map(item => (
            <li key={item.id} className={item.checked ? 'checked' : ''}>
              <label>
                <input type="checkbox" checked={item.checked} onChange={() => handleToggle(item.id)} />
                {item.label}
              </label>
              <button className="btn-delete-item" onClick={() => handleDeleteItem(item.id)}>×</button>
            </li>
          ))}
        </ul>
        <form className="add-item-form" onSubmit={handleAddItem}>
          <input type="text" value={newItem} onChange={e => setNewItem(e.target.value)} placeholder="アイテムを追加" />
          <button type="submit" className="btn-primary">追加</button>
        </form>
      </div>
    )
  }

  return (
    <div className="page checklist">
      <div className="page-header">
        <h2>チェックリスト</h2>
        <button className="btn-primary" onClick={() => setView('new')}>+ 新規</button>
      </div>
      <div className="trip-list">
        {trips?.length === 0 && <p className="empty-msg">旅行の記録がありません</p>}
        {trips?.map(trip => {
          const checked = trip.items.filter((i: ChecklistItem) => i.checked).length
          const total = trip.items.length
          return (
            <div key={trip.id} className="trip-card" onClick={() => { setSelectedId(trip.id!); setView('detail') }}>
              <div className="trip-card-main">
                <span className="trip-name">{trip.name}</span>
                <span className="trip-date">{trip.date}</span>
              </div>
              <div className="trip-progress">
                <div className="progress-bar-wrap small">
                  <div className="progress-bar" style={{ width: `${total > 0 ? (checked / total) * 100 : 0}%` }} />
                </div>
                <span>{checked}/{total}</span>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
