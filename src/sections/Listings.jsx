import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { listings as staticListings } from '../data/listings'
import PropertyCard from '../components/PropertyCard'
import styles from './Listings.module.css'

const ACTIVE_STATUSES = ['For Sale', 'Coming Soon', 'Under Contract', 'Pending']

async function fetchFromSupabase() {
  const { data, error } = await supabase
    .from('listings')
    .select('*')
    .in('status', ACTIVE_STATUSES)
    .order('display_order', { ascending: true })
    .order('created_at', { ascending: false })
  if (error) throw error
  return data
}

export default function Listings() {
  const [listings, setListings] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const supabaseConfigured =
      import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_ANON_KEY

    if (!supabaseConfigured) {
      setListings(staticListings)
      setLoading(false)
      return
    }

    fetchFromSupabase()
      .then(setListings)
      .catch(() => setListings(staticListings))
      .finally(() => setLoading(false))
  }, [])

  return (
    <section id="listings" className={styles.section}>
      <div className="container">
        <p className={styles.eyebrow}>Available Now</p>
        <h2 className={styles.title}>Featured Properties</h2>
        <p className={styles.sub}>Hand-selected listings in Austin's most desirable neighborhoods.</p>

        {loading ? (
          <p style={{ textAlign: 'center', padding: '60px 0', color: 'var(--text-muted)' }}>Loading properties…</p>
        ) : listings.length === 0 ? (
          <p style={{ textAlign: 'center', padding: '60px 0', color: 'var(--text-muted)' }}>No listings available at this time.</p>
        ) : (
          <div className={styles.grid}>
            {listings.map((listing) => (
              <PropertyCard key={listing.id} listing={listing} />
            ))}
          </div>
        )}

        <div className={styles.footer}>
          <a href="#contact" className={styles.allListingsBtn}>
            Inquire About More Properties
          </a>
        </div>
      </div>
    </section>
  )
}
