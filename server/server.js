// Standalone Chumcall signaling server (for a VPS). The app has the same server built in.
// signaling.js is a copy of ../client/signaling.js — keep them in sync.
const { createSignalingServer, MAX_PEERS } = require('./signaling');

const PORT = Number(process.env.PORT) || 8080;
const PASSWORD = process.env.CHUMCALL_PASSWORD || '';
const log = (s) => console.log(new Date().toISOString(), s);

createSignalingServer({ port: PORT, password: PASSWORD, log }).then(() =>
  log(`Chumcall signaling on :${PORT}, rooms up to ${MAX_PEERS}${PASSWORD ? ' (password protected)' : ''}`));
