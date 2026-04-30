import { testimonials } from '../data/testimonials'
import styles from './Testimonials.module.css'

export default function Testimonials() {
  return (
    <section id="testimonials" className={styles.section}>
      <div className="container">
        <p className={styles.eyebrow}>Client Stories</p>
        <h2 className={styles.title}>What My Clients Say</h2>
        <p className={styles.sub}>Real results from real people who trusted me with their biggest investment.</p>

        <div className={styles.grid}>
          {testimonials.map((t) => (
            <blockquote key={t.id} className={styles.card}>
              <p className={styles.quote}>{t.text}</p>
              <footer className={styles.author}>
                <span className={styles.authorName}>{t.name}</span>
                <span className={styles.authorRel}>{t.relationship}</span>
              </footer>
            </blockquote>
          ))}
        </div>
      </div>
    </section>
  )
}
