import { Arrow } from '../home/ui'

const support = 'support@fitnyx.in'
const deletionRequest =
  'mailto:' +
  support +
  '?subject=Account%20Deletion%20Request&body=Please%20delete%20my%20FitNyx%20account%20and%20all%20associated%20data.%0A%0AAccount%20email%3A%20'

export const documents = {
  'privacy-policy': {
    title: 'Privacy Policy',
    lines: ['Privacy', 'Policy'],
    symbol: 'privacy',
    updated: 'December 25, 2026',
    description:
      'How FitNyx collects and uses your information, including workouts, meal photos, health data, AI conversations and GPS routes.',
    sections: [
      {
        id: 'introduction',
        title: 'Introduction',
        body: (
          <>
            <p>
              Welcome to FitNyx ("we", "our", or "us"). This Privacy Policy
              explains how we collect, use, disclose, and protect your
              information when you use our website and services. By using
              FitNyx, you agree to the practices described in this Privacy
              Policy.
            </p>
          </>
        ),
      },
      {
        id: 'information-we-collect',
        title: 'Information We Collect',
        body: (
          <>
            <h3>A. Personal Information</h3>
            <p>
              When you create an account, we may collect: Name, Email address,
              Age, Gender, Height, Weight, Fitness goals, and Profile
              preferences.
            </p>

            <h3>B. Workout & Health Data</h3>
            <p>
              When you use FitNyx, we may collect: Workout plans, Exercise logs
              (sets, reps, weight, duration), Session history, Progress data,
              and Nutrition-related inputs.
            </p>

            <h3>C. AI Interaction Data</h3>
            <p>
              When you use the AI Coach: Messages you send, AI responses, and
              Context generated from your fitness profile and logs.
            </p>

            <h3>D. Location Data (Roam)</h3>
            <p>
              Only when you start a Roam (a GPS-tracked run, walk or ride), the
              app records your location to draw your route and calculate
              distance, pace and speed — including while the screen is locked,
              until you finish or pause. Location is never collected at any
              other time, and we only request “while using the app” permission.
              Saved routes are stored with your account, used for your stats and
              AI coaching, and deleted when you delete the Roam or your account.
            </p>

            <h3>E. Health App Data (optional)</h3>
            <p>
              If you connect Apple Health or Health Connect, FitNyx saves your
              Roams, workouts and weight there. It reads your steps, active
              calories, heart rate, heart rate variability, resting heart rate
              and sleep. Readiness is worked out on your phone. When you save a
              Roam, its average and highest heart rate are stored with your
              account. You can disconnect at any time.
            </p>

            <h3>F. Meal Photos (optional)</h3>
            <p>
              If you log a meal from a photo, the photo is sent to a third-party
              AI provider to identify the foods. FitNyx does not store the photo.
              Only the foods you choose to add are saved.
            </p>

            <h3>G. Friends & Arena</h3>
            <p>
              Other users can find you by username, see your profile photo and
              send you a friend request. Friends, and people you send a request
              to, can also see your name. Friends can see your Arena scores. You appear on Global leaderboards only if you turn on “Show
              me on Global”. Your Roam routes are never shown to other users.
            </p>

            <h3>H. Crash Reports</h3>
            <p>
              If the app crashes or runs into an error, we may receive a
              technical report with details such as your device model, app version
              and what went wrong.
            </p>

            <h3>I. Waitlist</h3>
            <p>
              If you join the waitlist on this website, we store your email
              address and use it to confirm your place and tell you when FitNyx
              launches.
            </p>
          </>
        ),
      },
      {
        id: 'how-we-use-information',
        title: 'How We Use Your Information',
        body: (
          <>
            <p>
              We use your information to provide and improve FitNyx services,
              personalize workout recommendations, generate AI-based fitness
              insights, and comply with legal obligations. We do not sell your
              personal data to third parties.
            </p>
          </>
        ),
      },
      {
        id: 'ai-processing',
        title: 'AI Processing',
        body: (
          <>
            <p>
              FitNyx may use third-party AI providers to generate personalized
              fitness responses. Relevant fitness and profile data may be
              processed securely. AI responses are informational only and do not
              constitute medical advice.
            </p>
          </>
        ),
      },
      {
        id: 'data-rights',
        title: 'Data Rights & Security',
        body: (
          <>
            <p>
              We implement reasonable safeguards to protect your information.
              Depending on your location, you may have rights to access,
              correct, or delete your data. Contact us at{' '}
              <a href={'mailto:' + support}>{support}</a> to exercise these
              rights.
            </p>
          </>
        ),
      },
    ],
  },
  'terms-of-service': {
    title: 'Terms of Service',
    lines: ['Terms of', 'Service'],
    symbol: 'terms',
    updated: 'February 16, 2026',
    description:
      'Read the terms for using FitNyx, your responsibilities and the limitations of AI coaching.',
    sections: [
      {
        id: 'acceptance',
        title: 'Acceptance of Terms',
        body: (
          <>
            <p>
              By accessing or using FitNyx, you agree to be bound by these Terms
              of Service. If you do not agree, you may not use the service.
            </p>
          </>
        ),
      },
      {
        id: 'service',
        title: 'Description of Service',
        body: (
          <>
            <p>
              FitNyx provides workout planning tools, exercise tracking, fitness
              analytics, and AI-based fitness insights. FitNyx is a fitness
              support platform and does not provide medical services.
            </p>
          </>
        ),
      },
      {
        id: 'responsibilities',
        title: 'User Responsibilities',
        body: (
          <>
            <p>
              You agree to provide accurate information and maintain the
              confidentiality of your account. You use FitNyx at your own risk.
              Always consult a healthcare provider before beginning any exercise
              program.
            </p>
          </>
        ),
      },
      {
        id: 'ai-coach',
        title: 'AI Coach Usage',
        body: (
          <>
            <p>
              The AI Coach generates responses based on user data and may
              occasionally produce inaccurate information. It should not be
              relied upon for medical decisions.
            </p>
          </>
        ),
      },
      {
        id: 'liability',
        title: 'Limitation of Liability',
        body: (
          <>
            <p>
              To the maximum extent permitted by law, FitNyx shall not be liable
              for injuries, health issues, or data loss associated with the use
              of the service.
            </p>
          </>
        ),
      },
    ],
  },
  'delete-account': {
    title: 'Delete Account & Data',
    lines: ['Delete', 'Account'],
    symbol: 'account',
    description:
      'How to delete your FitNyx account and data in the app or by email, and how to cancel a scheduled deletion.',
    sections: [
      {
        id: 'in-app',
        title: 'Delete in the app',
        body: (
          <>
            <ol>
              <li>
                Open FitNyx and go to <strong>Settings</strong>.
              </li>
              <li>
                Choose <strong>Delete Account</strong>, then tap{' '}
                <strong>Delete My Account</strong>.
              </li>
              <li>
                Review the details and confirm. FitNyx signs you out and
                deactivates your account immediately.
              </li>
            </ol>
            <aside className="deletion-window">
              <h3>You have 30 days to change your mind.</h3>
              <p>
                Log back in within 30 days to cancel the deletion. After that,
                FitNyx permanently deletes your account and its data.
              </p>
            </aside>
          </>
        ),
      },
      {
        id: 'email-request',
        title: 'Request deletion by email',
        body: (
          <>
            <p>
              You can also email <a href={'mailto:' + support}>{support}</a> to
              request permanent deletion. Include the email address linked to
              your FitNyx account. We’ll process your request within 30 days and
              confirm by email once it’s complete.
            </p>
            <a className="access deletion-email" href={deletionRequest}>
              Draft email request <Arrow angle={-45} />
            </a>
          </>
        ),
      },
      {
        id: 'data',
        title: 'What data is deleted?',
        body: (
          <ul className="deletion-list">
            <li>Your profile and preferences</li>
            <li>Workout plans and exercise logs</li>
            <li>Session history, body measurements and progress data</li>
            <li>Nutrition plans and food logs</li>
            <li>Goals, friends and Arena scores</li>
            <li>AI coach conversation history</li>
            <li>Roam routes (GPS tracks) and activity history</li>
          </ul>
        ),
      },
      {
        id: 'facebook',
        title: 'Disconnect Facebook',
        body: (
          <>
            <p>
              If you signed up with Facebook, open{' '}
              <a href="https://www.facebook.com/settings?tab=applications">
                Apps and Websites
              </a>{' '}
              in Facebook settings. Find FitNyx and choose{' '}
              <strong>Remove</strong>.
            </p>
            <p>
              This revokes Facebook access only. To delete your FitNyx account,
              use the app or send an email request.
            </p>
          </>
        ),
      },
    ],
  },
}
