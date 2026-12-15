// In dev, Vite serves the page and forwards the API to server.js (run `npm start` alongside).
export default { build: { target: 'es2022' }, server: { proxy: { '/api': 'http://localhost:3000' } } };
