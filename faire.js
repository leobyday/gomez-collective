const slides     = Array.from(document.querySelectorAll('.slide'));
const prevBtn    = document.getElementById('prevBtn');
const nextBtn    = document.getElementById('nextBtn');
const counter    = document.getElementById('slideCounter');
const presentBtn = document.getElementById('presentBtn');
const notesBtn   = document.getElementById('notesBtn');

const total = slides.length;
let current = 0;
let step = 0;

// Extra click steps per slide before advancing (index = slide index)
// Slide 3 (idx 2): 1 step — reveal Roku work card
// Slide 4 (idx 3): 3 steps — reveal AminoChain deepdive cells 2, 3, 4
// Slide 6 (idx 5): 3 steps — reveal Roku deepdive cells 2, 3, 4
const extraSteps = [0, 0, 1, 3, 0, 3, 0, 0];

const workReveal = document.querySelectorAll('.work-reveal');

function onStepEnter(slideIndex, s) {
  if (slideIndex === 2) {
    workReveal.forEach(el => el.classList.toggle('is-visible', s >= 1));
  }
  if (slideIndex === 3 || slideIndex === 5) {
    slides[slideIndex].querySelectorAll('.cell-hidden').forEach((cell, i) => {
      cell.classList.toggle('cell-visible', i < s);
    });
  }
  localStorage.setItem('faire-current', slideIndex);
  localStorage.setItem('faire-step', s);
}

function updateButtons() {
  const atStart = current === 0 && step === 0;
  const atEnd   = current === total - 1 && step >= extraSteps[current];
  prevBtn.disabled = atStart;
  nextBtn.disabled = atEnd;
  counter.textContent = `${current + 1} / ${total}`;
}

function goTo(index) {
  slides[current].classList.remove('is-active');
  step = 0;
  current = index;
  onStepEnter(current, step);
  slides[current].classList.add('is-active');
  updateButtons();
}

function advance() {
  if (step < extraSteps[current]) {
    step++;
    onStepEnter(current, step);
    updateButtons();
  } else if (current < total - 1) {
    goTo(current + 1);
  }
}

function retreat() {
  if (step > 0) {
    step--;
    onStepEnter(current, step);
    updateButtons();
  } else if (current > 0) {
    goTo(current - 1);
  }
}

// Init
slides[0].classList.add('is-active');
onStepEnter(0, 0);
updateButtons();

prevBtn.addEventListener('click', retreat);
nextBtn.addEventListener('click', advance);

document.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowRight' || e.key === 'ArrowDown') advance();
  else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') retreat();
});

presentBtn.addEventListener('click', () => {
  const el = document.documentElement;
  if (el.requestFullscreen)            el.requestFullscreen();
  else if (el.webkitRequestFullscreen) el.webkitRequestFullscreen();
});

notesBtn.addEventListener('click', () => {
  window.open('faire-notes.html', 'faire-notes', 'width=640,height=520,resizable=yes');
});

// AminoChain deepdive — hover reveals shared visual above columns
const aminoGrid    = document.getElementById('aminoGrid');
const aminoVisuals = document.getElementById('aminoVisuals');
if (aminoGrid && aminoVisuals) {
  const cells   = Array.from(aminoGrid.querySelectorAll('.deepdive-cell'));
  const visuals = Array.from(aminoVisuals.querySelectorAll('.deepdive-visual-shared'));
  cells.forEach((cell, i) => {
    cell.addEventListener('mouseenter', () => {
      visuals.forEach(v => v.classList.remove('is-active'));
      if (visuals[i]) visuals[i].classList.add('is-active');
    });
    cell.addEventListener('mouseleave', () => {
      visuals.forEach(v => v.classList.remove('is-active'));
    });
  });
}
