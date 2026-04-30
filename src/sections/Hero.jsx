import { agent } from '../data/agent'
import styles from './Hero.module.css'

export default function Hero() {
  return (
    <section className={styles.hero}>
      <div className={styles.overlay} />
      <div className={styles.content}>
        <p className={styles.eyebrow}>Trusted Realtor® in {agent.office}</p>
        <h1 className={styles.headline}>
          Find Your<br />
          <em>Perfect Home</em>
        </h1>
        <p className={styles.sub}>
          {agent.name} — {agent.title}
        </p>
        <div className={styles.ctas}>
          <a href="#listings" className={styles.ctaPrimary}>View Listings</a>
          <a href="#contact" className={styles.ctaSecondary}>Get In Touch</a>
        </div>
      </div>

      <div className={styles.stats}>
        <div className={styles.stat}>
          <span className={styles.statNumber}>500+</span>
          <span className={styles.statLabel}>Homes Sold</span>
        </div>
        <div className={styles.divider} />
        <div className={styles.stat}>
          <span className={styles.statNumber}>12+</span>
          <span className={styles.statLabel}>Years Experience</span>
        </div>
        <div className={styles.divider} />
        <div className={styles.stat}>
          <span className={styles.statNumber}>Top 1%</span>
          <span className={styles.statLabel}>Travis County</span>
        </div>
      </div>
    </section>
  )
}
