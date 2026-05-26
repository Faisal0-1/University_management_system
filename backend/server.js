const app = require('./app');

const PORT = process.env.PORT || 5000;

const server = app.listen(PORT, () => {
  console.log(`=================================================`);
  console.log(`University Admission Server running on port ${PORT}`);
  console.log(`API Health Check: http://localhost:${PORT}/api/health`);
  console.log(`=================================================`);
});

// Handle server shutdown or unhandled rejections
process.on('unhandledRejection', (err) => {
  console.error('Unhandled Promise Rejection:', err);
  // Optional: Gracefully close the server, but during dev keep it alive
});

process.on('SIGTERM', () => {
  server.close(() => {
    console.log('Server terminated gracefully');
  });
});
