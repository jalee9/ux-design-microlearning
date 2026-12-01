/*
   Designing for the User: self-guided lesson interactions.
   Everything here is small, dependency-free JavaScript. If the script fails to
   load, the page still works: all content is in the HTML, and the CSS only hides
   reveal-on-answer content when the <html> element has the "js" class.
*/

// ---------------------------------------------------------------------------
// 1. Progress bar and current-chapter label
// ---------------------------------------------------------------------------
const progressFill = document.querySelector('#progress-fill');
const chapterLabel = document.querySelector('#current-chapter');

function updateProgress() {
  // How far down the page the user has scrolled, as a percentage.
  const scrollable = document.documentElement.scrollHeight - window.innerHeight;
  const percent = scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0;
  progressFill.style.width = `${Math.min(100, percent)}%`;
}
window.addEventListener('scroll', updateProgress, { passive: true });
window.addEventListener('resize', updateProgress);
updateProgress();

// IntersectionObserver tells us when a section crosses a line near the top of
// the screen, which is more efficient than checking every section on every scroll.
const chapterObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) chapterLabel.textContent = entry.target.dataset.chapter;
  });
}, { rootMargin: '-30% 0px -65% 0px' });
document.querySelectorAll('[data-chapter]').forEach((section) => chapterObserver.observe(section));

// ---------------------------------------------------------------------------
// 2. Reusable "answer, then reveal" pattern (used in chapters 2 and 7)
// ---------------------------------------------------------------------------
function setUpQuestion(container, verdicts) {
  const choices = container.querySelectorAll('.choice');
  const reveal = container.querySelector('.reveal');
  const verdict = reveal.querySelector('[data-feedback]');

  choices.forEach((choice) => {
    choice.setAttribute('aria-pressed', 'false');
    choice.addEventListener('click', () => {
      // aria-pressed tells assistive technology which option is selected.
      choices.forEach((c) => c.setAttribute('aria-pressed', String(c === choice)));
      verdict.textContent = verdicts[choice.dataset.choice];

      const firstReveal = !reveal.classList.contains('is-open');
      reveal.classList.add('is-open');
      // Move focus to the feedback the first time, so keyboard and screen-reader
      // users land on the answer instead of being left behind at the buttons.
      if (firstReveal) reveal.focus({ preventScroll: false });
    });
  });
}

setUpQuestion(document.querySelector('[data-vote]'), {
  learn: 'Not quite, and that is exactly the point.',
  workshops: 'Not quite, and that is exactly the point.',
  continue: 'Right. But did you hesitate first?'
});

setUpQuestion(document.querySelector('[data-grade]'), {
  yes: 'That is the trap.',
  unsure: 'Good instinct.'
});

// ---------------------------------------------------------------------------
// 3. "Your turn" recommendation, echoed back in the redesign chapter
// ---------------------------------------------------------------------------
const turnForm = document.querySelector('#turn-form');
const ideaBox = document.querySelector('#your-idea');
const ideaText = document.querySelector('#your-idea-text');

turnForm.addEventListener('submit', (event) => {
  event.preventDefault();   // stay on this page; nothing is sent anywhere
  const recommend = document.querySelector('#recommend').value.trim();
  const identify = document.querySelector('#identify').value.trim();
  const evaluate = document.querySelector('#evaluate').value.trim();

  if (recommend || identify || evaluate) {
    // textContent (not innerHTML) safely displays whatever the user typed.
    const parts = [];
    if (identify) parts.push(`The user wants to ${identify}`);
    if (evaluate) parts.push(`but the page ${evaluate}`);
    if (recommend) parts.push(`so I would change ${recommend}`);
    ideaText.textContent = `“${parts.join(', ')}.” Does the redesign do something like this?`;
    ideaBox.hidden = false;
  }
  document.querySelector('#redesign').scrollIntoView();
});

const exampleButton = document.querySelector('[data-show-example]');
const example = document.querySelector('#example-answer');
exampleButton.addEventListener('click', () => {
  const open = example.classList.toggle('is-open');
  exampleButton.setAttribute('aria-expanded', String(open));
  exampleButton.textContent = open ? 'Hide the example' : 'See an example answer';
});

// ---------------------------------------------------------------------------
// 4. Original / Redesigned confirmation toggle
// ---------------------------------------------------------------------------
const confirmations = {
  original: {
    src: 'lesson/img/original-confirmation.png',
    url: '…/original/confirmation',
    alt: 'Original confirmation page. Heading: Thank You! Text: Your request has been received. Additional information will be provided as appropriate. Reference FD-28491 and a Continue button.'
  },
  redesigned: {
    src: 'lesson/img/redesigned-confirmation.png',
    url: '…/redesigned/confirmation',
    alt: 'Redesigned confirmation page. A check mark and the heading You are registered! A card repeats the workshop date, time and location. Text says a confirmation email with the Microsoft Teams link was sent. Buttons: Add to Calendar and Manage Registration.'
  }
};
const confirmImg = document.querySelector('#confirm-img');
const confirmUrl = document.querySelector('#confirm-url');
const segButtons = document.querySelectorAll('.seg');
const checklistItems = document.querySelectorAll('.checklist li');

// Add a hidden word to each checklist item so screen readers hear
// "answered" or "not answered" rather than just a symbol.
checklistItems.forEach((item) => {
  const status = document.createElement('span');
  status.className = 'sr-only';
  item.append(status);
});

// Preload the second screenshot so the switch feels instant.
new Image().src = confirmations.redesigned.src;

function showConfirmation(version) {
  const data = confirmations[version];
  confirmImg.src = data.src;
  confirmImg.alt = data.alt;
  confirmUrl.textContent = data.url;
  segButtons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.version === version)));
  checklistItems.forEach((item) => {
    const yes = item.dataset[version] === 'yes';
    item.classList.toggle('is-yes', yes);
    item.classList.toggle('is-no', !yes);
    item.querySelector('.sr-only').textContent = yes ? ' (answered)' : ' (not answered)';
  });
  document.querySelectorAll('[data-note]').forEach((note) => {
    note.hidden = note.dataset.note !== version;
  });
}
segButtons.forEach((button) => {
  button.addEventListener('click', () => showConfirmation(button.dataset.version));
});
showConfirmation('original');

// ---------------------------------------------------------------------------
// 5. Fit the live demo sites on small screens
// ---------------------------------------------------------------------------
// On a phone, the demo site would wrap so much that its buttons fall below the
// frame. Instead, we render it at a minimum width of 480px and scale it down to
// fit, like a small preview of the real page. On wider screens the scale is 1.
const FRAME_MIN_WIDTH = 480;
const FRAME_HEIGHT = 740;

function fitFrames() {
  document.querySelectorAll('.frame-viewport').forEach((viewport) => {
    const iframe = viewport.querySelector('iframe');
    const available = viewport.clientWidth;
    const renderWidth = Math.max(available, FRAME_MIN_WIDTH);
    const scale = available / renderWidth;
    iframe.style.width = `${renderWidth}px`;
    iframe.style.height = `${FRAME_HEIGHT}px`;
    iframe.style.transform = scale < 1 ? `scale(${scale})` : '';
    viewport.style.height = `${FRAME_HEIGHT * scale}px`;
  });
}
window.addEventListener('resize', fitFrames);
fitFrames();
