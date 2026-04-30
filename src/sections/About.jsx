import { agent } from '../data/agent'
import styles from './About.module.css'

export default function About() {
  return (
    <section id="about" className={styles.section}>
      <div className="container">
        <div className={styles.grid}>
          <div className={styles.imageCol}>
            <div className={styles.photoFrame}>
              <div className={styles.photoPlaceholder}>
                <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <circle cx="12" cy="8" r="4"/>
                  <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7"/>
                </svg>
                <span>Agent Photo</span>
              </div>
            </div>
            <div className={styles.badge}>
              <span className={styles.badgeNumber}>500+</span>
              <span className={styles.badgeText}>Homes Sold</span>
            </div>
          </div>

          <div className={styles.textCol}>
            <p className={styles.eyebrow}>About Me</p>
            <h2 className={styles.title}>{agent.name}</h2>
            <p className={styles.agentTitle}>{agent.title}</p>

            {agent.bio.map((paragraph, i) => (
              <p key={i} className={styles.bio}>{paragraph}</p>
            ))}

            <ul className={styles.credentials}>
              {agent.credentials.map((cred, i) => (
                <li key={i}>{cred}</li>
              ))}
            </ul>

            <div className={styles.socials}>
              <a href={agent.socials.instagram} aria-label="Instagram">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="2" y="2" width="20" height="20" rx="5" ry="5"/>
                  <circle cx="12" cy="12" r="4"/>
                  <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/>
                </svg>
              </a>
              <a href={agent.socials.linkedin} aria-label="LinkedIn">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/>
                  <rect x="2" y="9" width="4" height="12"/>
                  <circle cx="4" cy="4" r="2"/>
                </svg>
              </a>
              <a href={agent.socials.facebook} aria-label="Facebook">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/>
                </svg>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
