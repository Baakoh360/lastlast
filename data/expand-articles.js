const fs = require('fs');
const path = require('path');
const filePath = path.join(__dirname, 'resources-pool.ts');
let s = fs.readFileSync(filePath, 'utf8');

const selfCareContent = [
  "Self-care is anything you do to look after your emotional and physical wellbeing.",
  "It is not selfish; it is what allows you to show up for work and relationships.",
  "",
  "**What self-care can include**",
  "",
  "Rest, sleep, movement, eating regularly, staying connected, and setting boundaries.",
  "",
  "Content summarised and adapted from Mind (UK). For the full resource, follow the source link above."
].join("\n");

const block = s.indexOf("id: 'art-self-care-mind'");
const start = s.indexOf("content: `", block) + 10;
const end = s.indexOf("`,\n  },", start) + 2;
s = s.slice(0, start) + selfCareContent + s.slice(end);
s = s.replace(/(id: 'art-self-care-mind'[\s\S]*?)duration: '5 min read'/, "$1duration: '9 min read'");
s = s.replace(/(id: 'art-self-care-mind'[\s\S]*?)readTime: 5,/, "$1readTime: 9,");
fs.writeFileSync(filePath, s);
console.log("Done");
