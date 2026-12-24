const covers = {
  'how-ai-coaching-changes-training': '/journal/coach.webp',
  'progressive-overload-without-burnout': '/journal/strength.webp',
  'nutrition-that-supports-the-goal': '/journal/nutrition.webp',
}

export function coverFor(post) {
  return post.cover || covers[post.slug] || '/home/sprint.webp'
}
