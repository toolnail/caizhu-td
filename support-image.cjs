// Embed the original JPEG without resizing or recompressing it.
const fs = require('node:fs');
const path = require('node:path');
const file = path.join(__dirname, 'docs', 'support', 'ada.jpg');
module.exports = 'data:image/jpeg;base64,' + fs.readFileSync(file).toString('base64');
