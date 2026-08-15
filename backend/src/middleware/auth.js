const jwt = require('jsonwebtoken');

/**
 * Middleware to verify JWT token and extract user ID
 * Why: We need to link sessions/operations to authenticated users
 */
function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

  if (!token) {
    return res.status(401).json({ 
      error: 'Access token required',
      message: 'Please log in to access this feature' 
    });
  }

  jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key', (err, user) => {
    if (err) {
      return res.status(403).json({ 
        error: 'Invalid or expired token',
        message: 'Please log in again' 
      });
    }
    req.userId = user.userId;
    next();
  });
}

module.exports = {
  authenticateToken
};