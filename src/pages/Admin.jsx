import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { LISTING_STATUSES, getStatusColor } from '../config/statuses'
import styles from './Admin.module.css'

export default function Admin() {
  const [session, setSession] = useState(null)
  const [authLoading, setAuthLoading] = useState(true)

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session)
      setAuthLoading(false)
    })
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_e, s) => setSession(s))
    return () => subscription.unsubscribe()
  }, [])

  if (authLoading) return <div className={styles.splash}>Loading…</div>
  if (!session) return <LoginScreen />
  return <Dashboard session={session} />
}

// ─── Login ───────────────────────────────────────────────────────────────────

function LoginScreen() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setLoading(true)
    setError('')
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) setError(error.message)
    setLoading(false)
  }

  return (
    <div className={styles.loginWrap}>
      <div className={styles.loginCard}>
        <h1 className={styles.loginTitle}>Admin Panel</h1>
        <p className={styles.loginSub}>Sign in to manage your listings</p>
        <form onSubmit={handleSubmit} className={styles.loginForm}>
          <label className={styles.label}>Email</label>
          <input type="email" value={email} onChange={e => setEmail(e.target.value)} className={styles.input} required autoFocus />
          <label className={styles.label}>Password</label>
          <input type="password" value={password} onChange={e => setPassword(e.target.value)} className={styles.input} required />
          {error && <p className={styles.errorMsg}>{error}</p>}
          <button type="submit" className={styles.btnPrimary} disabled={loading}>
            {loading ? 'Signing in…' : 'Sign In'}
          </button>
        </form>
      </div>
    </div>
  )
}

// ─── Dashboard ───────────────────────────────────────────────────────────────

function Dashboard({ session }) {
  const [listings, setListings] = useState([])
  const [listingsLoading, setListingsLoading] = useState(true)
  const [addMode, setAddMode] = useState('mls')

  useEffect(() => { loadListings() }, [])

  async function loadListings() {
    setListingsLoading(true)
    const { data } = await supabase
      .from('listings')
      .select('*')
      .order('display_order', { ascending: true })
      .order('created_at', { ascending: false })
    setListings(data ?? [])
    setListingsLoading(false)
  }

  async function handleStatusChange(id, status) {
    await supabase.from('listings').update({ status }).eq('id', id)
    setListings(prev => prev.map(l => l.id === id ? { ...l, status } : l))
  }

  async function handleFeaturedToggle(id, featured) {
    await supabase.from('listings').update({ featured }).eq('id', id)
    setListings(prev => prev.map(l => l.id === id ? { ...l, featured } : l))
  }

  async function handleDelete(id) {
    if (!confirm('Remove this listing from your site?')) return
    await supabase.from('listings').delete().eq('id', id)
    setListings(prev => prev.filter(l => l.id !== id))
  }

  async function handleMove(id, dir) {
    const idx = listings.findIndex(l => l.id === id)
    const to = idx + dir
    if (to < 0 || to >= listings.length) return
    const next = [...listings]
    next.splice(idx, 1)
    next.splice(to, 0, listings[idx])
    setListings(next)
    await Promise.all(next.map((l, i) =>
      supabase.from('listings').update({ display_order: i }).eq('id', l.id)
    ))
  }

  return (
    <div className={styles.wrap}>
      <header className={styles.header}>
        <span className={styles.headerTitle}>Listings Admin</span>
        <div className={styles.headerRight}>
          <span className={styles.headerEmail}>{session.user.email}</span>
          <button onClick={() => supabase.auth.signOut()} className={styles.signOutBtn}>Sign Out</button>
        </div>
      </header>

      <main className={styles.main}>
        {/* ── Add listing ── */}
        <section className={styles.card}>
          <h2 className={styles.cardTitle}>Add New Listing</h2>
          <div className={styles.tabs}>
            <button className={`${styles.tab} ${addMode === 'mls' ? styles.tabActive : ''}`} onClick={() => setAddMode('mls')}>Import from MLS</button>
            <button className={`${styles.tab} ${addMode === 'manual' ? styles.tabActive : ''}`} onClick={() => setAddMode('manual')}>Add Manually</button>
          </div>
          {addMode === 'mls'
            ? <MlsForm listingsCount={listings.length} onSaved={loadListings} />
            : <ManualForm listingsCount={listings.length} onSaved={loadListings} />
          }
        </section>

        {/* ── Listings table ── */}
        <section className={styles.card}>
          <h2 className={styles.cardTitle}>Current Listings <span className={styles.count}>({listings.length})</span></h2>
          {listingsLoading ? (
            <p className={styles.empty}>Loading…</p>
          ) : listings.length === 0 ? (
            <p className={styles.empty}>No listings yet. Add one above.</p>
          ) : (
            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Address</th>
                    <th>MLS ID</th>
                    <th>Price</th>
                    <th>Details</th>
                    <th>Status</th>
                    <th>Tag</th>
                    <th>Featured</th>
                    <th>Order</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {listings.map((l, idx) => (
                    <tr key={l.id} className={['Sold', 'Off Market'].includes(l.status) ? styles.rowDimmed : ''}>
                      <td>
                        <p className={styles.tdAddr}>{l.address}</p>
                        <p className={styles.tdCity}>{l.city}</p>
                      </td>
                      <td className={styles.tdMuted}>{l.mls_id ?? '—'}</td>
                      <td className={styles.tdPrice}>{l.price}</td>
                      <td className={styles.tdMuted}>{[l.beds && `${l.beds}bd`, l.baths && `${l.baths}ba`, l.sqft && `${l.sqft}sqft`].filter(Boolean).join(' ')}</td>
                      <td>
                        <select
                          value={l.status}
                          onChange={e => handleStatusChange(l.id, e.target.value)}
                          className={styles.statusSelect}
                          style={{ '--sc': getStatusColor(l.status) }}
                        >
                          {LISTING_STATUSES.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
                        </select>
                      </td>
                      <td className={styles.tdMuted}>{l.tag ?? '—'}</td>
                      <td>
                        <input
                          type="checkbox"
                          checked={!!l.featured}
                          onChange={e => handleFeaturedToggle(l.id, e.target.checked)}
                          className={styles.checkbox}
                          title="Show as featured"
                        />
                      </td>
                      <td>
                        <div className={styles.orderBtns}>
                          <button onClick={() => handleMove(l.id, -1)} disabled={idx === 0} className={styles.orderBtn} title="Move up">↑</button>
                          <button onClick={() => handleMove(l.id, 1)} disabled={idx === listings.length - 1} className={styles.orderBtn} title="Move down">↓</button>
                        </div>
                      </td>
                      <td>
                        <button onClick={() => handleDelete(l.id)} className={styles.deleteBtn} title="Remove listing">✕</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  )
}

// ─── MLS import form ─────────────────────────────────────────────────────────

function MlsForm({ listingsCount, onSaved }) {
  const [mlsId, setMlsId] = useState('')
  const [fetching, setFetching] = useState(false)
  const [preview, setPreview] = useState(null)
  const [fetchError, setFetchError] = useState('')
  const [status, setStatus] = useState('For Sale')
  const [tag, setTag] = useState('')
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState('')

  async function handleFetch(e) {
    e.preventDefault()
    if (!mlsId.trim()) return
    setFetching(true)
    setFetchError('')
    setPreview(null)
    try {
      const { data, error } = await supabase.functions.invoke('fetch-mls-listing', {
        body: { mlsId: mlsId.trim() },
      })
      if (error) throw new Error(error.message)
      if (data.error) throw new Error(data.error)
      setPreview(data.listing)
    } catch (err) {
      setFetchError(err.message)
    }
    setFetching(false)
  }

  async function handleSave() {
    if (!preview) return
    setSaving(true)
    setSaveError('')
    const { error } = await supabase.from('listings').insert({
      ...preview,
      mls_id: mlsId.trim(),
      status,
      tag: tag.trim() || null,
      display_order: listingsCount,
    })
    if (error) {
      setSaveError(error.message)
    } else {
      setMlsId('')
      setPreview(null)
      setStatus('For Sale')
      setTag('')
      onSaved()
    }
    setSaving(false)
  }

  return (
    <div className={styles.formBody}>
      <form onSubmit={handleFetch} className={styles.mlsRow}>
        <input
          type="text"
          placeholder="MLS Listing ID"
          value={mlsId}
          onChange={e => setMlsId(e.target.value)}
          className={styles.input}
        />
        <button type="submit" className={styles.btnPrimary} disabled={fetching || !mlsId.trim()}>
          {fetching ? 'Fetching…' : 'Fetch Listing'}
        </button>
      </form>
      {fetchError && <p className={styles.errorMsg}>{fetchError}</p>}

      {preview && (
        <div className={styles.preview}>
          <div className={styles.previewInfo}>
            <p className={styles.previewAddr}>{preview.address}</p>
            <p className={styles.previewCity}>{preview.city}</p>
            <p className={styles.previewPrice}>{preview.price}</p>
            <p className={styles.previewStats}>
              {[preview.beds && `${preview.beds} bd`, preview.baths && `${preview.baths} ba`, preview.sqft && `${preview.sqft} sqft`].filter(Boolean).join(' · ')}
            </p>
          </div>
          <div className={styles.previewFields}>
            <div>
              <label className={styles.label}>Status</label>
              <select value={status} onChange={e => setStatus(e.target.value)} className={styles.select}>
                {LISTING_STATUSES.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
              </select>
            </div>
            <div>
              <label className={styles.label}>Tag <span className={styles.optional}>(optional)</span></label>
              <input type="text" placeholder="Featured, New Listing, Luxury…" value={tag} onChange={e => setTag(e.target.value)} className={styles.input} />
            </div>
          </div>
          {saveError && <p className={styles.errorMsg}>{saveError}</p>}
          <button onClick={handleSave} className={styles.btnAccent} disabled={saving}>
            {saving ? 'Saving…' : 'Save Listing'}
          </button>
        </div>
      )}
    </div>
  )
}

// ─── Manual form ─────────────────────────────────────────────────────────────

const EMPTY_FORM = { address: '', city: '', price: '', beds: '', baths: '', sqft: '', status: 'For Sale', tag: '', image_url: '' }

function ManualForm({ listingsCount, onSaved }) {
  const [form, setForm] = useState(EMPTY_FORM)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  function field(key) {
    return { value: form[key], onChange: e => setForm(p => ({ ...p, [key]: e.target.value }) ) }
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setSaving(true)
    setError('')
    const { error } = await supabase.from('listings').insert({
      ...form,
      beds: parseInt(form.beds) || null,
      baths: parseInt(form.baths) || null,
      price: form.price.trim() || null,
      tag: form.tag.trim() || null,
      image_url: form.image_url.trim() || null,
      display_order: listingsCount,
    })
    if (error) {
      setError(error.message)
    } else {
      setForm(EMPTY_FORM)
      onSaved()
    }
    setSaving(false)
  }

  return (
    <form onSubmit={handleSubmit} className={styles.formBody}>
      <div className={styles.formGrid}>
        <div>
          <label className={styles.label}>Address *</label>
          <input type="text" {...field('address')} className={styles.input} required placeholder="142 Maple Grove Drive" />
        </div>
        <div>
          <label className={styles.label}>City, State ZIP</label>
          <input type="text" {...field('city')} className={styles.input} placeholder="Austin, TX 78701" />
        </div>
        <div>
          <label className={styles.label}>Price</label>
          <input type="text" {...field('price')} className={styles.input} placeholder="$485,000" />
        </div>
        <div>
          <label className={styles.label}>Beds</label>
          <input type="number" min="0" {...field('beds')} className={styles.input} />
        </div>
        <div>
          <label className={styles.label}>Baths</label>
          <input type="number" min="0" step="0.5" {...field('baths')} className={styles.input} />
        </div>
        <div>
          <label className={styles.label}>Sqft</label>
          <input type="text" {...field('sqft')} className={styles.input} placeholder="2,340" />
        </div>
        <div>
          <label className={styles.label}>Status</label>
          <select {...field('status')} className={styles.select}>
            {LISTING_STATUSES.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
          </select>
        </div>
        <div>
          <label className={styles.label}>Tag <span className={styles.optional}>(optional)</span></label>
          <input type="text" {...field('tag')} className={styles.input} placeholder="Featured, New Listing, Luxury…" />
        </div>
        <div className={styles.colSpan2}>
          <label className={styles.label}>Image URL <span className={styles.optional}>(optional)</span></label>
          <input type="url" {...field('image_url')} className={styles.input} placeholder="https://…" />
        </div>
      </div>
      {error && <p className={styles.errorMsg}>{error}</p>}
      <button type="submit" className={styles.btnAccent} disabled={saving} style={{ marginTop: 16 }}>
        {saving ? 'Saving…' : 'Save Listing'}
      </button>
    </form>
  )
}
