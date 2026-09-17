const fs = require('fs');
const path = require('path');

const realDir = fs.realpathSync(__dirname);
process.chdir(realDir);
process.argv = [process.argv[0], path.join(realDir, 'node_modules', 'next', 'dist', 'bin', 'next'), 'dev'];
require(path.join(realDir, 'node_modules', 'next', 'dist', 'bin', 'next'));
