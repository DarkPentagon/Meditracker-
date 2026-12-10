const modules = [
  { icon: '👨‍👩‍👧‍👦', title: 'Family profiles', detail: 'Keep each family member’s medication information organized.' },
  { icon: '💊', title: 'Medicines', detail: 'Record medicine names, strengths, and prescribed instructions.' },
  { icon: '⏰', title: 'Alarms & schedules', detail: 'Plan recurring reminders that are designed to work offline.' },
  { icon: '✓', title: 'Dose tracking', detail: 'Record taken, skipped, and unconfirmed doses.' },
  { icon: '📊', title: 'History & reports', detail: 'Review medication activity and prepare reports.' },
  { icon: '🔒', title: 'Local privacy', detail: 'Keep family records on this device with local backup options.' },
];

export default function App() {
  return (
    <main className="app-shell">
      <header className="topbar">
        <div className="brand-mark" aria-hidden="true">✚</div>
        <div><strong>Meditracker</strong><span>Family Medication Manager</span></div>
        <span className="offline-pill">● Offline-first</span>
      </header>
      <section className="hero">
        <p className="eyebrow">YOUR FAMILY’S MEDICATION COMPANION</p>
        <h1>Care together.<br /><em>Stay on schedule.</em></h1>
        <p className="hero-copy">A simple place to organize family medication routines, reminders, and dose history — stored locally on your device.</p>
        <div className="hero-note"><span>✓</span> No online database or account required</div>
      </section>
      <section className="section-heading"><div><p className="eyebrow">PRODUCT FOUNDATION</p><h2>What Meditracker will include</h2></div><span className="status">Planning scaffold</span></section>
      <section className="module-grid">
        {modules.map((module) => <article className="module-card" key={module.title}><div className="module-icon">{module.icon}</div><h3>{module.title}</h3><p>{module.detail}</p></article>)}
      </section>
      <footer>Early project scaffold · Not for clinical use · Follow the instructions provided by your healthcare professional.</footer>
    </main>
  );
}
