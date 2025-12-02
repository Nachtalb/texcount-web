import express from 'express';
import cors from 'cors';
import bodyParser from 'body-parser';
import { exec } from 'child_process';
import fs from 'fs';
import path from 'path';
import os from 'os';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
// Security: Limit input size to 1MB or configured limit
const maxPostSize = process.env.MAX_POST_SIZE || '1mb';
app.use(bodyParser.json({ limit: maxPostSize }));

const TEXCOUNT_PATH = path.join(__dirname, 'texcount.pl');

// Ensure texcount.pl exists
if (!fs.existsSync(TEXCOUNT_PATH)) {
  console.warn("WARNING: texcount.pl not found in root directory.");
  console.warn("Please run 'node setup.js' to download it.");
}

app.post('/api/count', (req, res) => {
  const { latex, useCharCount } = req.body;

  if (!latex) {
    return res.status(400).json({ error: 'No LaTeX content provided' });
  }

  // Create a unique temporary file
  const tempDir = os.tmpdir();
  const tempFile = path.join(tempDir, `texcount_${Date.now()}_${Math.random().toString(36).substring(7)}.tex`);

  fs.writeFile(tempFile, latex, (err) => {
    if (err) {
      console.error('Failed to write temp file:', err);
      return res.status(500).json({ error: 'Failed to process input' });
    }

    // Construct command: perl texcount.pl [options] tempFile
    const args = [TEXCOUNT_PATH, "-sub=chapter"];
    if (useCharCount) args.push('-char');
    args.push(tempFile);

    // Escape spaces in paths if necessary.
    // We use exec here for simplicity.
    const command = `perl "${args.join('" "')}"`;

    console.log('Executing:', command);

    exec(command, { maxBuffer: 1024 * 1024 * 10 }, (error, stdout, stderr) => {
      // Clean up temp file
      fs.unlink(tempFile, (unlinkErr) => {
        if (unlinkErr) console.error('Error cleaning up temp file:', unlinkErr);
      });

      if (error) {
        console.error('Exec error:', error);
        // TexCount might return non-zero exit codes on warnings, but we usually want stdout anyway.
        // If stdout is empty, it's a real error.
        if (!stdout) {
             return res.status(500).json({
                 error: 'Execution failed',
                 details: stderr || error.message
             });
        }
      }

      res.json({ output: stdout });
    });
  });
});

// Serve static files in production (Docker)
// Assumes 'npm run build' outputs to 'dist' folder
const distPath = path.join(__dirname, 'dist');
if (fs.existsSync(distPath)) {
  app.use(express.static(distPath));

  // Catch-all route to serve index.html for client-side routing
  app.get(/.*/, (req, res) => {
    res.sendFile(path.join(distPath, 'index.html'));
  });
}

app.listen(PORT, () => {
  console.log(`TexCount Server running on http://localhost:${PORT}`);
});
