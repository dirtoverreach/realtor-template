import { getStatusColor } from '../config/statuses'
import styles from './PropertyCard.module.css'

function BedIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M2 20v-8a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v8"/>
      <path d="M2 12V6a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v6"/>
      <path d="M2 16h20"/>
      <path d="M6 12V8h12v4"/>
    </svg>
  )
}

function BathIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M9 6 6.5 3.5a1.5 1.5 0 0 0-1-.4 2 2 0 0 0-2 2v2a2 2 0 0 0 2 2h12"/>
      <path d="M5 8v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8"/>
      <path d="M3 20h18"/>
    </svg>
  )
}

function AreaIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="2"/>
      <path d="M3 9h18M9 21V9"/>
    </svg>
  )
}

export default function PropertyCard({ listing }) {
  // Support both DB field (image_url) and static data field (image)
  const imgSrc = listing.image_url || listing.image
  const statusColor = getStatusColor(listing.status)

  return (
    <article className={styles.card}>
      <div className={styles.image}>
        {imgSrc ? (
          <img src={imgSrc} alt={listing.address} loading="lazy" />
        ) : (
          <div className={styles.imagePlaceholder}>
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M3 9.5 12 3l9 6.5V21H3V9.5Z"/>
              <rect x="9" y="14" width="6" height="7"/>
            </svg>
          </div>
        )}
        {listing.tag && <span className={styles.tag}>{listing.tag}</span>}
        <span className={styles.status} style={{ background: statusColor }}>{listing.status}</span>
      </div>

      <div className={styles.body}>
        <p className={styles.price}>{listing.price}</p>
        <p className={styles.address}>{listing.address}</p>
        <p className={styles.city}>{listing.city}</p>

        <div className={styles.stats}>
          {listing.beds && <span><BedIcon /> {listing.beds} bd</span>}
          {listing.baths && <span><BathIcon /> {listing.baths} ba</span>}
          {listing.sqft && <span><AreaIcon /> {listing.sqft} sqft</span>}
        </div>

        <a href="#contact" className={styles.inquireBtn}>Inquire</a>
      </div>
    </article>
  )
}
