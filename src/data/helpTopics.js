// IDs are public bookmarks shared with the site footer.
export const about = {
  id: 'about-fitnyx',
  title: 'About FitNyx',
  paragraphs: [
    'FitNyx brings workout planning, meal logging and GPS tracking into one app. Ask Filo, the in-app AI coach, about training, nutrition and recovery.',
    'FitNyx is coming to iOS and Android. Join the waitlist to get an email when the app launches.',
  ],
}

export const guides = [
  {
    id: 'fitness-goals',
    title: 'Set Fitness Goals',
    image: '/home/guard.webp',
    summary: 'Choose your training level, schedule and equipment.',
    paragraphs: [
      'Open your Profile, tap the gear for Settings, then select Fitness Profile.',
      'Choose your primary goal and experience level. If you’re new to training, pick Beginner.',
      'Under Routine, set your training days, session length and available equipment. Save your profile to use these preferences in your plan.',
    ],
  },
  {
    id: 'log-workout',
    keywords: 'workout tracking routine exercises',
    title: 'Log a Workout',
    image: '/journal/strength.webp',
    screen: 1,
    alt: 'Training plan with today’s exercises and the Start today’s workout button',
    summary: 'Start a session and record your sets, weights and reps.',
    paragraphs: [
      'Open Workouts and pick a routine or program, or tap Build a workout to start from scratch.',
      'Start the workout and check the exercises. The clock waits until you tap Start or tick off your first set.',
      'Enter the weight and reps for each set, then tick it off. FitNyx fills in your previous weights where available.',
      'Finish the workout to review your sets under History. If you trained offline, your session syncs when you reconnect.',
    ],
  },
  {
    id: 'log-meal',
    keywords: 'meals diet meal tracking macros',
    title: 'Log a Meal',
    image: '/journal/nutrition.webp',
    screen: 3,
    alt: 'A planned meal showing calories, protein, portion controls and the meal log button',
    summary: 'Find a food, adjust portions and track your nutrition.',
    paragraphs: [
      'Open Nutrition from Home, tap Log food and search for what you ate, or select a recent food. With Pro, you can also take a photo and review the foods FitNyx identifies.',
      'Adjust the portion size and check the calories and protein.',
      'Add the food to your log. For a meal from your plan, open the meal and tap “I ate this” to record it.',
    ],
  },
  {
    id: 'gps-activity',
    keywords: 'GPS tracking runs bike cycling route recording',
    title: 'Record a GPS Activity',
    image: '/home/sprint.webp',
    summary: 'Map a run, walk or bike ride with Roam.',
    paragraphs: [
      'Open Roam and choose Stride for running or walking, or Ride for cycling.',
      'Allow location access so Roam can map your route and measure distance.',
      'Start recording when you set off. Roam keeps recording with the screen locked. Detected vehicle travel is excluded from distance and XP.',
      'Finish and save the activity when you’re done.',
    ],
  },
  {
    id: 'progress',
    title: 'Review Progress',
    image: '/home/waves.webp',
    screen: 4,
    alt: 'Progress overview with the date range, Active time chart and workout totals',
    summary: 'Compare active time and lifting volume over time.',
    paragraphs: [
      'Open the Progress tab and select Overview.',
      'Choose a time range. For example, use 7D for the last seven days or 30D for the last thirty.',
      'Read the Active time chart to compare workouts and Roam activities. Check the totals below it for distance and weight lifted.',
    ],
  },
]
