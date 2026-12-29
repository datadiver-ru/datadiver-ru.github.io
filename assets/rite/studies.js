const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
const videos = document.querySelectorAll('#studies video');
const visible = new Set();
const stopped = new WeakSet();
function update(video) {
  if (document.hidden || !visible.has(video)) {
    video.pause();
  } else if (!motion.matches && !stopped.has(video)) {
    video.play().catch(() => {});
  }
}
const observer = new IntersectionObserver(entries => {
  for (const {target, intersectionRatio} of entries) {
    if (intersectionRatio >= 0.25) visible.add(target);
    else visible.delete(target);
    update(target);
  }
}, {threshold: [0, 0.25]});
for (const video of videos) {
  video.addEventListener('pause', () => {
    if (visible.has(video) && !document.hidden) stopped.add(video);
  });
  video.addEventListener('play', () => stopped.delete(video));
  observer.observe(video);
}
document.addEventListener('visibilitychange', () => videos.forEach(update));
motion.addEventListener('change', () => {
  for (const video of videos) {
    if (motion.matches) video.pause();
    else { stopped.delete(video); update(video); }
  }
});
