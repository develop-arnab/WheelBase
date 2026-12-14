import { useEffect, useRef, useState, type ReactNode } from 'react'
import type { Vehicle } from '../data/fleet'
import { Icon } from './Icon'

/*
  The photo gallery: a pop-up on the native <dialog> element (focus is
  trapped, Esc closes; it fades in and photos crossfade, see motion.css) with all the photos
  of one vehicle, arrows and the arrow keys.
*/

function Shell({ open, onClose, label, className, children }: { open: boolean; onClose: () => void; label: string; className: string; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const d = ref.current
    if (!d) return
    if (open && !d.open) d.showModal()
    if (!open && d.open) d.close()
  }, [open])
  return (
    <dialog
      ref={ref}
      className={`modal ${className}`}
      aria-label={label}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === ref.current) onClose() // a click on the dimmed backdrop
      }}
    >
      {open && children}
    </dialog>
  )
}

export function GalleryDialog({ vehicle, onClose }: { vehicle: Vehicle | null; onClose: () => void }) {
  const [i, setI] = useState(0)
  useEffect(() => setI(0), [vehicle])
  const n = vehicle?.gallery.length ?? 0
  const go = (d: number) => setI((x) => (x + d + n) % n)
  return (
    <Shell open={!!vehicle} onClose={onClose} label={vehicle ? `${vehicle.name}: photos` : 'Photos'} className="modal--gallery">
      {vehicle && n > 0 && (
        <div
          className="gal"
          onKeyDown={(e) => {
            if (e.key === 'ArrowRight') go(1)
            if (e.key === 'ArrowLeft') go(-1)
          }}
        >
          <div className="gal__bar">
            <p className="gal__title">
              {vehicle.name}
              <span>
                {i + 1} / {n}
              </span>
            </p>
            <button type="button" className="gal__close" onClick={onClose} aria-label="Close photos" autoFocus>
              <Icon name="x" size={20} />
            </button>
          </div>
          <div className="gal__stage">
            <button type="button" className="gal__nav" onClick={() => go(-1)} aria-label="Previous photo">
              <Icon name="arrowLeft" size={20} />
            </button>
            <img key={i} className="gal__img" src={vehicle.gallery[i]} alt={`${vehicle.name}, photo ${i + 1} of ${n}`} width={1280} height={960} />
            <button type="button" className="gal__nav" onClick={() => go(1)} aria-label="Next photo">
              <Icon name="arrowRight" size={20} />
            </button>
          </div>
          {/* the next photo loads in the background so the arrow feels instant */}
          <img src={vehicle.gallery[(i + 1) % n]} alt="" className="gal__preload" width={1} height={1} />
        </div>
      )}
    </Shell>
  )
}
