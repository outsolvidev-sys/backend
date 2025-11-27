const fs = require('fs');
const path = require('path');

/**
 * Middleware to ensure required directories exist
 */
exports.ensureDirectoriesExist = () => {
  const tempDir = path.join(__dirname, '..', 'temp');
  
  if (!fs.existsSync(tempDir)) {
    console.log('Creating temp directory for file exports...');
    fs.mkdirSync(tempDir, { recursive: true });
  }
  
  return (req, res, next) => {
    next();
  };
}; 