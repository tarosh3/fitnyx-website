// Blog post data — edit / add / remove freely.
// Each post: { slug, title, excerpt, date (ISO), readMinutes, tags[], cover, author, content (JSX or string of HTML) }

export const blogPosts = [
  {
    slug: 'how-ai-coaching-changes-training',
    title: 'How AI coaching changes the way you train',
    excerpt: "Generic plans treat everyone the same. Context-aware coaching uses your goals, your limits and your recent training. Here's the difference.",
    date: '2026-05-12',
    readMinutes: 1,
    tags: ['AI Coach', 'Training Science'],
    // cover: '/assets/blog-ai-coach.jpg',  // add image to public/assets/ then uncomment
author: { name: 'Tarosh M.', role: 'Founder, FitNyx' },
    content: `
<p>Most fitness apps hand you a plan, then forget about you. <strong>FitNyx works the other way</strong>: before Filo, our AI coach, answers a question, it can see your goals, your recent workouts and the limits you've told us about.</p>

<h2>The problem with static plans</h2>
<p>Static plans assume you'll execute perfectly. You won't. You'll travel, get sick, sleep four hours, miss a week. A coach that can't see that drift can't help you adjust for it.</p>

<h2>What context-aware means</h2>
<ul>
  <li><strong>Recent training.</strong> Filo can see your latest workouts, how your main lifts are moving and which muscle groups you haven't trained in the last 30 days.</li>
  <li><strong>Your limits.</strong> Add an injury or limitation to your Fitness Profile and Filo takes it into account until you change it. It isn't a doctor, so get pain checked first.</li>
  <li><strong>Your goal.</strong> Building muscle, losing fat or getting stronger. Same lift, different advice.</li>
  <li><strong>What you tell it.</strong> Save a note in Coach Memory, such as "I train at home with dumbbells", and Filo can use it in every new chat.</li>
</ul>

<h2>Concrete example</h2>
<p>Ask: <em>"What should I train today?"</em></p>
<p>Generic answer: "Whatever is next on the plan."</p>
<p>The kind of answer Filo can give: <em>"You've trained chest and back this week, but not legs. Start with goblet squats and Romanian deadlifts. You said you train at home, so dumbbells are all you need."</em></p>
<p>It's what a training partner who remembers your week would say. Available at 6 a.m. without a phone call.</p>
    `,
  },
  {
    slug: 'progressive-overload-without-burnout',
    title: 'Progressive overload without burnout: the volume vs. intensity trap',
    excerpt: 'Adding weight every week is the easy version. The version that actually keeps working past month three is harder — and the data shows why.',
    date: '2026-04-29',
    readMinutes: 1,
    tags: ['Training Science', 'Programming'],
    // cover: '/assets/blog-progressive-overload.jpg',  // add image to public/assets/ then uncomment
    author: { name: 'Tarosh M.', role: 'Founder, FitNyx' },
    content: `
<p>"Add 2.5 kg every week" works until it doesn't. Usually somewhere between week 6 and week 12 your bar speed slows, sleep gets worse, motivation tanks. That isn't laziness — it's a programming bug.</p>

<h2>Volume is the lever you forget</h2>
<p>Intensity (weight on the bar) is what you remember. Volume (sets × reps × weight) is what your body actually adapts to. Strong intermediates run flat intensity for weeks while ratcheting up volume — then deload — then push intensity.</p>

<h2>Three signals that you're overshooting</h2>
<ul>
  <li>Bar speed drops on the same weight you hit clean last week.</li>
  <li>Resting heart rate creeps up 5+ bpm over baseline.</li>
  <li>You start dreading sessions you used to look forward to.</li>
</ul>

<h2>How FitNyx handles it</h2>
<p>The Strength view in Progress shows how your main lifts are moving and how many sets each muscle group is getting. With FitNyx Pro, the adaptive program builds the easier weeks in: every fourth week is lighter, except the last, which tests what you built. Miss two or more workouts and the weekly check-in repeats that week instead of moving you on. That's the whole game: <strong>knowing when to back off so you can push harder later</strong>.</p>
    `,
  },
  {
    slug: 'nutrition-that-supports-the-goal',
    title: 'Nutrition that actually supports the goal — not just the calories',
    excerpt: 'Hitting your calorie target while sleeping four hours and eating 60g of protein is not the same as a real cut. Macros and timing matter.',
    date: '2026-04-14',
    readMinutes: 1,
    tags: ['Nutrition', 'Recovery'],
    // cover: '/assets/blog-nutrition.jpg',  // add image to public/assets/ then uncomment
    author: { name: 'Tarosh M.', role: 'Founder, FitNyx' },
    content: `
<p>Calorie tracking apps got one thing right: input matters. They got the rest wrong: a 2,200 kcal day of donuts and a 2,200 kcal day of chicken, rice, and greens do not produce the same body.</p>

<h2>Protein is the floor, not the ceiling</h2>
<p>For most lifters, 1.6–2.2 g of protein per kg bodyweight is the band where muscle gain is supported without diminishing returns. Hit the floor every day before you worry about anything else.</p>

<h2>Carbs around training</h2>
<p>Carbs are not the enemy on a cut — they're the fuel that lets you keep lifting hard while in deficit. Front-load them around your session. Trim them from the meals nowhere near it.</p>

<h2>Fat keeps hormones honest</h2>
<p>Drop fat too low (under ~0.6 g/kg) and testosterone, sleep, and mood all drag. Stay above the floor even on aggressive cuts.</p>

<h2>Nutrition planning in FitNyx</h2>
<p>Tell FitNyx your goal, your body stats and how often you train, and it works out a daily target for calories, protein, carbs and fat. Change those answers and the target changes with them. With FitNyx Pro, you can also get an AI diet plan built around that target, your food preferences and your allergies.</p>
    `,
  },
]

export function getPost(slug) {
  return blogPosts.find((p) => p.slug === slug) || null
}

export function getAllPostsSortedByDate() {
  return [...blogPosts].sort((a, b) => (a.date < b.date ? 1 : -1))
}
