// Admin credentials configuration
export const ADMIN_CREDENTIALS = {
  username: 'admin',
  password: 'admin123'
};

// Authentication helper functions
export const validateAdminCredentials = (username, password) => {
  return username === ADMIN_CREDENTIALS.username && password === ADMIN_CREDENTIALS.password;
};



export const isValidPassword = (password) => {
  return password && password.length >= 6;
};
