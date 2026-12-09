#!/usr/bin/env node
import readline from 'node:readline';
import { handleRpcMessage } from '../src/server.js';

const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });

rl.on('line', async (line) => {
  const trimmed = line.trim();
  if (!trimmed) return;
  try {
    const msg = JSON.parse(trimmed);
    const reply = await handleRpcMessage(msg);
    if (reply) process.stdout.write(`${JSON.stringify(reply)}\n`);
  } catch (err) {
    process.stdout.write(
      `${JSON.stringify({ jsonrpc: '2.0', id: null, error: { code: -32700, message: err.message } })}\n`,
    );
  }
});
