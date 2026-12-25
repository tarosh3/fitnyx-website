import { about, guides } from '../data/helpTopics'

const coach = [
  {
    id: 'ask-filo',
    title: 'What can I ask Filo?',
    paragraphs: [
      'Filo is your AI coach for workouts, meals, recovery and progress. Tap the coach icon in the app, choose a suggested question or write your own. You need an internet connection to chat.',
    ],
    link: ['/filo', 'Try the Filo demo'],
  },
  {
    id: 'coach-memory',
    title: 'How do I tell Filo what to remember?',
    paragraphs: [
      'Open your Profile, tap the gear for Settings, then select Coach Memory. Write a note of up to 120 words about your preferences, equipment or schedule, then tap Save. Filo can use that note in your next chat. You can edit it in the same place.',
    ],
  },
  {
    id: 'coach-limit',
    title: 'How many messages can I send?',
    paragraphs: [
      'FitNyx Free includes five messages to Filo each day. FitNyx Pro includes unlimited messages.',
    ],
    link: ['/#plans', 'Compare plans'],
  },
]

const account = [
  {
    id: 'reminders',
    title: 'Why are my reminders late or missing?',
    paragraphs: [
      'Check that notifications are on in Settings → Notifications. On Android 12 and newer, go to Settings → Reminders and allow “Alarms & reminders” for on-time alerts.',
    ],
  },
  {
    id: 'delete-account',
    title: 'How do I delete my account?',
    paragraphs: [
      'In the app, open your Profile, tap the gear for Settings, then choose Delete Account. If you can’t access the app, follow the email instructions on the account deletion page.',
    ],
    link: ['/delete-account', 'Account deletion options'],
  },
]

const questions = [
  { ...about, link: ['/about', 'Our story'] },
  {
    id: 'beginners',
    title: 'Can I start as a beginner?',
    paragraphs: [
      'Yes. Set your experience level, schedule and equipment in your Fitness Profile. FitNyx uses those choices to build your starting plan.',
    ],
    link: ['/help#fitness-goals', 'Set fitness goals'],
  },
  {
    id: 'offline',
    title: 'Can I track workouts offline?',
    paragraphs: [
      'Yes. Log sets, reps and weights without a signal. Your session syncs when you reconnect. Filo chat requires an internet connection.',
    ],
  },
  {
    id: 'watch',
    title: 'Do I need a watch?',
    paragraphs: [
      'You can track lifts and GPS runs with just your phone. Connecting a compatible health app adds recovery data such as sleep and resting heart rate.',
    ],
  },
  {
    id: 'launch',
    title: 'Where can I download FitNyx?',
    paragraphs: [
      'FitNyx is coming to iPhone and Android. Join the waitlist for an email when the app launches.',
    ],
  },
]

export const topics = [
  { label: 'Guides', title: 'App guides', items: guides },
  { label: 'Filo', title: 'Filo AI Coach', items: coach },
  { label: 'Account', title: 'Account & settings', items: account },
  { label: 'FAQ', title: 'Frequently asked questions', items: questions },
]
