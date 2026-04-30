import { agent } from '../data/agent'
import styles from './Footer.module.css'

export default function Footer() {
  const year = new Date().getFullYear()

  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <div className={styles.top}>
          <div className={styles.brand}>
            <p className={styles.name}>{agent.name}</p>
            <p className={styles.title}>{agent.title}</p>
          </div>

          <nav className={styles.nav}>
            <a href="#listings">Listings</a>
            <a href="#about">About</a>
            <a href="#testimonials">Testimonials</a>
            <a href="#contact">Contact</a>
          </nav>

          <div className={styles.contact}>
            <a href={`tel:${agent.phone}`}>{agent.phone}</a>
            <a href={`mailto:${agent.email}`}>{agent.email}</a>
          </div>
        </div>

        <div className={styles.bottom}>
          <p>© {year} {agent.name}. All rights reserved.</p>
          <p>Equal Housing Opportunity</p>
        </div>
      </div>
    </footer>
  )
}
