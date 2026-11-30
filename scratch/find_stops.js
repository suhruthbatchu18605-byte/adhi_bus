const fs = require('fs');
const path = require('path');

function searchDir(dir) {
  const results = [];
  try {
    const list = fs.readdirSync(dir);
    for (const item of list) {
      if (item === 'node_modules' || item === '.git') continue;
      const fullPath = path.join(dir, item);
      const stat = fs.statSync(fullPath);
      if (stat.isDirectory()) {
        results.push(...searchDir(fullPath));
      } else {
        if (/\.(js|jsx|html|json|css|ts|tsx)$/i.test(item)) {
          const content = fs.readFileSync(fullPath, 'utf8');
          if (content.includes('Wipro Circle') || content.includes('Varadhi Junction')) {
            results.push(fullPath);
          }
        }
      }
    }
  } catch (e) {}
  return results;
}

const matches = searchDir('.');
console.log('Files containing Wipro Circle or Varadhi Junction:');
console.log(matches);
