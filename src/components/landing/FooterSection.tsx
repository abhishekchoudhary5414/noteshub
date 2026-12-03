import Link from 'next/link';
import styles from './FooterSection.module.css';

export function FooterSection() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className={styles.footer}>
      <div className={styles.container}>
        <div className={styles.hero}>
          <div>
            <p className={styles.eyebrow}>NotesHub</p>
            <h4 className={styles.heroTitle}>Study smarter with curated resources that actually help.</h4>
          </div>
          <Link href="/student/browse" className={styles.cta}>Explore now</Link>
        </div>

        <div className={styles.grid}>
          <div>
            <h4 className={styles.title}>Platform</h4>
            <ul className={styles.list}>
              <li><Link href="/" className={styles.link}>Home</Link></li>
              <li><Link href="/student/browse" className={styles.link}>Browse notes</Link></li>
              <li><Link href="/student/syllabus" className={styles.link}>Browse syllabuses</Link></li>
              <li><Link href="/article" className={styles.link}>Articles</Link></li>
              <li><Link href="/faq" className={styles.link}>FAQs</Link></li>
              <li><Link href="/contact" className={styles.link}>Contact</Link></li>
              <li><Link href="/admin/login" className={styles.link}>Admin</Link></li>
            </ul>
          </div>
          <div>
            <h4 className={styles.title}>Resources &amp; SEO</h4>
            <ul className={styles.list}>
              <li><a href="/sitemap.xml" className={styles.link}>Sitemap</a></li>
              <li><a href="/llms.txt" className={styles.link}>LLMs.txt</a></li>
              <li><a href="/llms-full.txt" className={styles.link}>LLMs Full</a></li>
            </ul>
          </div>
          <div>
            <h4 className={styles.title}>Partners</h4>
            <ul className={styles.list}>
              <li><a href="https://www.gracetechnologies.uk" target="_blank" rel="noopener noreferrer" className={styles.link}>Grace Technologies</a></li>
              <li><a href="https://www.anksquare.com" target="_blank" rel="noopener noreferrer" className={styles.link}>Anksquare</a></li>
              <li><a href="https://technologies.ditvi.org" target="_blank" rel="noopener noreferrer" className={styles.link}>Ditvi Technologies</a></li>
              <li><a href="https://merchandise.rehas.in" target="_blank" rel="noopener noreferrer" className={styles.link}>Rehas Merchandise</a></li>
              <li><a href="https://rehas.in" target="_blank" rel="noopener noreferrer" className={styles.link}>Rehas</a></li>
            </ul>
          </div>
          <div>
            <h4 className={styles.title}>Contact</h4>
            <ul className={styles.list}>
              <li><a href="mailto:notesmarketplace07@gmail.com" className={styles.link}>notesmarketplace07@gmail.com</a></li>
            </ul>
          </div>
        </div>

        <div className={styles.bottom}>
          <p>© {currentYear} NotesHub. All rights reserved.</p>
          <p>Made with care for ambitious learners.</p>
        </div>
      </div>
    </footer>
  );
}
