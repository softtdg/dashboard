import { useEffect, useMemo, useState } from 'react'
import { ClipboardList, Cog, FileText, House, Layers, Package, Pencil, RefreshCcw, ShoppingCart } from 'lucide-react'
import logo from './assets/tdg-logo.png'
import './App.css'
import Detail from './sop/Detail'
import Overview from './sop/Overview'
import RecordList from './sop/RecordList'
import BackorderBoard from './supply/BackorderBoard'
import LineList from './supply/LineList'
import PartsBoard from './supply/PartsBoard'
import RmaBoard from './rma/RmaBoard'
import DesignBoard from './research/DesignBoard'
import InventoryBoard from './research/InventoryBoard'
import PurchasingBoard from './research/PurchasingBoard'
import MpfBoard from './research/MpfBoard'
import SalesBoard from './research/SalesBoard'

const TABS = [
  { id: 'sop', label: 'SOP', icon: FileText },
  { id: 'backorder', label: 'Backorder', icon: Package },
  { id: 'parts', label: 'Parts', icon: Cog },
  { id: 'rma', label: 'RMA', icon: RefreshCcw },
  { id: 'design', label: 'Design', icon: Pencil },
  { id: 'purchasing', label: 'Purchasing', icon: ShoppingCart },
  { id: 'sales', label: 'Sales', icon: House },
  { id: 'inventory', label: 'Inventory', icon: Layers },
  { id: 'mpf', label: 'MPF', icon: ClipboardList },
]

function tabFromPath(path = window.location.pathname) {
  const slug = path.replace(/^\/+|\/+$/g, '').split('/')[0]
  return TABS.some((item) => item.id === slug) ? slug : 'sop'
}

export default function App() {
  const [tab, setTab] = useState(() => tabFromPath())
  const [months, setMonths] = useState('24')
  const [filters, setFilters] = useState({ customer: '', program: '', leadHand: '', location: '' })
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [list, setList] = useState(null)
  const [detailId, setDetailId] = useState(null)
  const [supply, setSupply] = useState(null)
  const [supplyError, setSupplyError] = useState('')
  const [supplyLoading, setSupplyLoading] = useState(false)

  const params = useMemo(() => {
    const search = new URLSearchParams({ months })
    Object.entries(filters).forEach(([key, value]) => {
      if (value) search.set(key, value)
    })
    return search.toString()
  }, [months, filters])

  useEffect(() => {
    if (tab !== 'sop') return undefined
    const controller = new AbortController()
    setLoading(true)
    setError('')
    fetch(`/api/sop/dashboard?${params}`, { signal: controller.signal })
      .then(async (response) => {
        const body = await response.json()
        if (!response.ok) throw new Error(body.message || 'Dashboard failed')
        setData(body.data)
      })
      .catch((err) => {
        if (err.name !== 'AbortError') setError(err.message)
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })
    return () => controller.abort()
  }, [params, tab])

  useEffect(() => {
    if (tab !== 'backorder' && tab !== 'parts') return undefined
    const controller = new AbortController()
    setSupplyLoading(true)
    setSupplyError('')
    setSupply(null)
    const path = tab === 'backorder' ? '/api/supply/backorders' : '/api/supply/parts'
    fetch(`${path}?${params}`, { signal: controller.signal })
      .then(async (response) => {
        const body = await response.json()
        if (!response.ok) throw new Error(body.message || 'Dashboard failed')
        setSupply(body.data)
      })
      .catch((err) => {
        if (err.name !== 'AbortError') setSupplyError(err.message)
      })
      .finally(() => {
        if (!controller.signal.aborted) setSupplyLoading(false)
      })
    return () => controller.abort()
  }, [params, tab])

  function openTab(next) {
    const slug = tabFromPath(`/${next}`)
    if (window.location.pathname !== `/${slug}`) {
      window.history.pushState(null, '', `/${slug}`)
    }
    setTab(slug)
    setList(null)
    setDetailId(null)
    setSupply(null)
  }

  useEffect(() => {
    const slug = tabFromPath()
    if (window.location.pathname !== `/${slug}`) {
      window.history.replaceState(null, '', `/${slug}`)
    }
    document.title = `${TABS.find((item) => item.id === slug).label} Dashboard`
    function onPop() {
      const next = tabFromPath()
      setTab(next)
      setList(null)
      setDetailId(null)
      setSupply(null)
      document.title = `${TABS.find((item) => item.id === next).label} Dashboard`
    }
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])

  useEffect(() => {
    const currentTab = TABS.find((item) => item.id === tab)
    document.title = `${currentTab.label} Dashboard`
  }, [tab])

  const current = TABS.find((item) => item.id === tab)

  return (
    <div className="app">
      <div className="shell">
        <div className="brand">
          <img src={logo} alt="TDG Transit Design Group" />
        </div>
        <p className="shell-name">{current?.label} Dashboard</p>
      </div>

      <div className="stage">
      <nav className="tabs" aria-label="Dashboards">
        {TABS.map((item) => (
          <a
            key={item.id}
            href={`/${item.id}`}
            className={tab === item.id ? 'on' : ''}
            aria-current={tab === item.id ? 'page' : undefined}
            onClick={(event) => {
              if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return
              event.preventDefault()
              openTab(item.id)
            }}
          >
            <span className="tab-ico"><item.icon size={18} strokeWidth={1.8} /></span>
            {item.label}
          </a>
        ))}
      </nav>

      <main>
        {tab === 'sop' && !list && (
          <Overview
            data={data}
            error={error}
            loading={loading}
            months={months}
            filters={filters}
            onMonths={setMonths}
            onFilters={setFilters}
            onOpenList={setList}
            onOpenDetail={setDetailId}
          />
        )}
        {tab === 'sop' && list && (
          <RecordList
            key={JSON.stringify(list)}
            query={list}
            months={months}
            filters={filters}
            onBack={() => setList(null)}
            onOpen={setDetailId}
          />
        )}
        {tab === 'backorder' && !list && (
          <BackorderBoard
            data={supply}
            error={supplyError}
            loading={supplyLoading}
            months={months}
            filters={filters}
            onMonths={setMonths}
            onFilters={setFilters}
            onOpenList={setList}
          />
        )}
        {tab === 'backorder' && list && (
          <LineList
            key={JSON.stringify(list)}
            kind="backorder"
            query={list}
            months={months}
            filters={filters}
            onBack={() => setList(null)}
            onOpenSop={setDetailId}
          />
        )}
        {tab === 'parts' && !list && (
          <PartsBoard
            data={supply}
            error={supplyError}
            loading={supplyLoading}
            months={months}
            filters={filters}
            onMonths={setMonths}
            onFilters={setFilters}
            onOpenLines={setList}
            onOpenPurchases={(query) => setList({ ...query, kind: 'purchase' })}
          />
        )}
        {tab === 'parts' && list?.kind === 'purchase' && (
          <LineList
            key={JSON.stringify(list)}
            kind="purchase"
            query={list}
            months={months}
            filters={filters}
            onBack={() => setList(null)}
          />
        )}
        {tab === 'rma' && <RmaBoard />}
        {tab === 'design' && <DesignBoard />}
        {tab === 'purchasing' && <PurchasingBoard />}
        {tab === 'sales' && <SalesBoard />}
        {tab === 'inventory' && <InventoryBoard />}
        {tab === 'mpf' && <MpfBoard />}
        {tab === 'parts' && list && list.kind !== 'purchase' && (
          <LineList
            key={JSON.stringify(list)}
            kind="backorder"
            query={list}
            months={months}
            filters={filters}
            onBack={() => setList(null)}
            onOpenSop={setDetailId}
          />
        )}
      </main>
      </div>

      {detailId && <Detail sopId={detailId} onClose={() => setDetailId(null)} />}
    </div>
  )
}
