// Behavior cloning with one nearest neighbor. Inputs describe signed offsets
// from the gripper to the pickup point or (when holding) the drop point.
const demonstrations = [];
for (let held = 0; held <= 1; held++) {
  for (let x = -4; x <= 4; x++) {
    for (let y = -4; y <= 4; y++) {
      const action = Math.abs(x) > Math.abs(y) ? (x > 0 ? 'right' : 'left')
        : y ? (y > 0 ? 'down' : 'up') : held ? 'release' : 'grasp';
      demonstrations.push({input:[x/4,y/4,held], action});
    }
  }
}
export function predict(dx,dy,held) {
  const input = [dx,dy,Number(held)];
  let best = Infinity, action;
  for (const sample of demonstrations) {
    const distance = sample.input.reduce((sum,v,i)=>sum+(v-input[i])**2,0);
    if (distance < best) {best=distance; action=sample.action;}
  }
  return action;
}
