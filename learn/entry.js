// Keep History's existing renderer/media private and lazy. Geography is a lesson
// in the same Learn entry, not a second film editor or an alternate Studio draft.
if (new URL(location.href).searchParams.get('subject') === 'geography') {
 const style = document.createElement('link');
 style.rel = 'stylesheet'; style.href = new URL('./geography/lesson.css', import.meta.url).href;
 document.head.append(style);
 await import('./geography/lesson.js');
} else {
 await import('./presentation.js?v=2026121203');
}
