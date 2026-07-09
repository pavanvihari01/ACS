export const logger = (req, res, next) => {
  const start = Date.now();

  res.on('finish', () => {
    const duration = Date.now() - start;
    const log = `${req.method} ${req.path} ${res.statusCode} ${duration}ms`;
    console.log(`[${new Date().toISOString()}] ${log}`);
  });

  next();
};
