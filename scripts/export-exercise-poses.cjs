// Usage: node scripts/export-exercise-poses.cjs <output.json>
const motion = require('../exercise-motion.js');
const fs = require('node:fs');
const output = process.argv[2];
if (!output) throw new Error('Provide an output JSON path.');
const colors = new Set(['#647b78', '#435b59', '#849894', '#304e4b']);
const poses = {};
for (const name of motion.names()) {
  const frames = side => Array.from({length: 9}, (_, i) => motion.pose(name, i / 8, side));
  const equipment = Array.from({length: 9}, (_, i) =>
    motion.scene(name, i / 8).shapes.filter(shape => colors.has(shape.color)));
  poses[name] = {guide: motion.guide(name), frames: frames(1), equipment};
  if (name === 'Dead Bug') poses['Dead Bug Alternate'] = {guide: motion.guide(name), frames: frames(-1), equipment};
}
fs.writeFileSync(output, JSON.stringify(poses));
