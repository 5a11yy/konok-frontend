import { useEffect, useMemo } from 'react'
import { MapContainer, Marker, Polyline, Popup, TileLayer, useMap } from 'react-leaflet'
import L from 'leaflet'
import type { TripDay } from '../lib/types'
import { t } from '../lib/i18n'

export const DAY_COLORS = ['#d4882a', '#b23a2b', '#4f6f52', '#2f6f8f', '#7a4f9a', '#a0522d', '#2b2118']
export const dayColor = (day: number) => DAY_COLORS[(day - 1) % DAY_COLORS.length]

const pin = (n: number, color: string, active: boolean) =>
  L.divIcon({
    className: '',
    iconSize: [30, 30],
    iconAnchor: [15, 15],
    html: `<div style="width:30px;height:30px;border-radius:50%;background:${color};color:#fff;display:grid;place-items:center;font:700 13px 'Konok Text',sans-serif;border:3px solid #fff;box-shadow:0 2px 8px rgba(0,0,0,.35);${active ? 'transform:scale(1.3);' : ''}">${n}</div>`,
  })

function FitBounds({ points }: { points: [number, number][] }) {
  const map = useMap()
  useEffect(() => {
    // Контейнер карты может поменять размер после первого рендера (анимация, мобильная вёрстка):
    // пересчитываем размер и границы, иначе крайние маркеры обрезаются.
    const fit = () => {
      map.invalidateSize()
      if (points.length === 1) map.setView(points[0], 10)
      else if (points.length > 1) map.fitBounds(L.latLngBounds(points), { padding: [40, 40] })
    }
    fit()
    let w = map.getContainer().clientWidth
    const ro = new ResizeObserver(() => {
      const nw = map.getContainer().clientWidth
      if (nw !== w) {
        w = nw
        fit()
      }
    })
    ro.observe(map.getContainer())
    return () => ro.disconnect()
  }, [map, points])
  return null
}

function FlyTo({ target }: { target: [number, number] | null }) {
  const map = useMap()
  useEffect(() => {
    if (target) map.flyTo(target, Math.max(map.getZoom(), 10), { duration: 0.6 })
  }, [map, target])
  return null
}

export function TripMap({
  days,
  activePlaceId,
  onSelect,
}: {
  days: TripDay[]
  activePlaceId?: number | null
  onSelect?: (placeId: number) => void
}) {
  const stops = useMemo(
    () =>
      days.flatMap((d) =>
        d.places.map((s, i) => ({ ...s, day: d.day, n: i + 1, pos: [s.place.lat, s.place.lng] as [number, number] })),
      ),
    [days],
  )
  const points = useMemo(() => stops.map((s) => s.pos), [stops])
  const active = stops.find((s) => s.place.id === activePlaceId)

  return (
    <MapContainer center={[41.5, 74.5]} zoom={6} scrollWheelZoom={false} className="h-full w-full">
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <FitBounds points={points} />
      <FlyTo target={active?.pos ?? null} />
      {days.map((d) => (
        <Polyline
          key={d.day}
          positions={d.places.map((s) => [s.place.lat, s.place.lng] as [number, number])}
          pathOptions={{ color: dayColor(d.day), weight: 3, opacity: 0.7, dashArray: '6 8' }}
        />
      ))}
      {stops.map((s) => (
        <Marker
          key={`${s.day}-${s.place.id}`}
          position={s.pos}
          icon={pin(s.n, dayColor(s.day), s.place.id === activePlaceId)}
          eventHandlers={{ click: () => onSelect?.(s.place.id) }}
        >
          <Popup>
            <b>
              {t('trip.day', { n: s.day })}: {s.place.name}
            </b>
            {s.place.promoted && <div style={{ color: '#b86e1a', fontWeight: 700 }}>★ {t('trip.recommended')}</div>}
            {s.note && <div style={{ marginTop: 4 }}>{s.note}</div>}
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  )
}
