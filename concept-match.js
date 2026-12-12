const activities = [
  [
    ['CLIP', 'Compare the object words with nine image regions.', 'The highest similarity score determines where the arm tries to pick up the object.'],
    ['Action policy', 'Choose the next movement or gripper command from the current state.', 'The policy uses the offset to the goal and whether the gripper is holding an object.'],
    ['Simulator', 'Move the arm and update the object’s position when it is released.', 'The simulator applies each action and draws the result on the table.'],
  ],
  [
    ['Object moved', 'The first run can change the highest scoring cell in the next run.', 'The cube is in a new cell, so the image crops fed to CLIP change.'],
    ['Direction changed', 'Changing “left” to “right” sends the arm to a different drop zone.', 'The command supplies a new destination while the object description stays “blue cube.”'],
    ['Wrong region selected', 'The arm can reach the chosen cell and still grasp the wrong object.', 'The actuator follows the location it received. Compare the selected cell with the intended object.'],
  ],
  [
    ['Test location robustness', 'Keep the command fixed and place the object in a different cell.', 'Changing only the scene lets you test whether the system can find the same object in a new spot.'],
    ['Diagnose an empty grasp', 'Compare the highest scoring cell with the occupied cells.', 'If that cell is empty, check the grounding step before changing how the arm moves.'],
    ['Evaluate delivery', 'Check both the identity of the moved object and its final cell.', 'A successful run moves the requested object to the requested destination.'],
  ],
];

export function renderMatchingActivity(root, level, onComplete) {
  const pairs = activities[level];
  const terms = root.querySelector('.match-terms');
  const targets = root.querySelector('.match-targets');
  const feedback = root.querySelector('.match-feedback');
  const solved = new Set();
  const cards = [];
  let selected = null;
  terms.replaceChildren();
  targets.replaceChildren();
  feedback.textContent = '0 of 3 matched.';

  function select(index) {
    selected = index;
    cards.forEach((card, i) => card.setAttribute('aria-pressed', String(i === index)));
  }

  function match(index, targetIndex, button, explanation) {
    if (index === null || solved.has(index) || solved.has(targetIndex)) return;
    const [term, prompt, why] = pairs[targetIndex];
    if (index !== targetIndex) {
      feedback.textContent = `${pairs[index][0]} does not match that description. Try another.`;
      return;
    }
    solved.add(index);
    select(null);
    cards[index].hidden = true;
    button.textContent = `${prompt} ✓ ${term}`;
    button.classList.add('matched');
    button.disabled = true;
    explanation.textContent = why;
    feedback.textContent = `${solved.size} of ${pairs.length} matched.`;
    if (solved.size === pairs.length) onComplete();
    else cards.find(card => !card.hidden)?.focus();
  }

  pairs.forEach(([term], index) => {
    const card = document.createElement('button');
    card.type = 'button';
    card.draggable = true;
    card.textContent = term;
    card.setAttribute('aria-pressed', 'false');
    card.addEventListener('click', () => select(selected === index ? null : index));
    card.addEventListener('dragstart', event => {
      select(index);
      event.dataTransfer.setData('application/x-vla-concept', String(index));
      event.dataTransfer.effectAllowed = 'move';
    });
    cards.push(card);
  });
  terms.append(cards[1], cards[2], cards[0]);

  pairs.forEach(([, prompt], index) => {
    const row = document.createElement('li');
    const button = document.createElement('button');
    const explanation = document.createElement('small');
    button.type = 'button';
    button.textContent = prompt;
    button.addEventListener('click', () => {
      if (selected === null) feedback.textContent = 'Choose a concept first.';
      else match(selected, index, button, explanation);
    });
    button.addEventListener('dragover', event => {
      if (!button.disabled && event.dataTransfer.types.includes('application/x-vla-concept')) {
        event.preventDefault();
      }
    });
    button.addEventListener('drop', event => {
      const data = event.dataTransfer.getData('application/x-vla-concept');
      if (data === '') return;
      event.preventDefault();
      const dragged = Number(data);
      if (Number.isInteger(dragged) && cards[dragged]) match(dragged, index, button, explanation);
    });
    row.append(button, explanation);
    targets.append(row);
  });
}
