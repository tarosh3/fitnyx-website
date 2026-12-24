import PolicyPage from './PolicyPage'
import { faqs } from '../data/faqs'
import { about, coach, guides } from '../data/helpTopics'

// Linked from the app's Settings → Help & FAQ. Kept as a plain page so the
// prerender step ships real HTML (crawlers, slow phones).
export default function Help() {
  return (
    <PolicyPage title="Help & FAQ">
      <p>Quick answers to common questions about the FitNyx app. Can’t find what you need? Email <a href="mailto:support@fitnyx.in">support@fitnyx.in</a> and we’ll get back to you.</p>

      <h2>Using the app</h2>
      {[about, coach, ...guides].map(({ id, title, paragraphs }) => (
        <section key={id} aria-labelledby={id}>
          <h3 id={id} tabIndex={-1}>{title}</h3>
          {paragraphs.map((text) => <p key={text}>{text}</p>)}
        </section>
      ))}

      <h2>Settings and account</h2>
      <h3>My reminders arrive late or not at all</h3>
      <p>Make sure notifications are on in <strong>Settings → Notifications</strong>. On Android 12 and newer, open <strong>Settings → Reminders</strong> and allow “Alarms &amp; reminders” so they fire exactly on time.</p>
      <h3>How do I delete my account?</h3>
      <p>In the app: <strong>Settings → Delete Account</strong>. You can also <a href="/delete-account">request deletion here</a>.</p>

      <h2>Frequently asked questions</h2>
      {faqs.map((f) => (
        <div key={f.q}>
          <h3>{f.q}</h3>
          <p>{f.a}</p>
        </div>
      ))}

      <h2>Contact</h2>
      <p>Email <a href="mailto:support@fitnyx.in">support@fitnyx.in</a> — include the email address on your FitNyx account so we can find it quickly.</p>
    </PolicyPage>
  )
}
