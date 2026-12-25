'use strict';

const { spawnSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const os = require('os');

test.each([['show', []], ['remove', ['--force']]])('%s suggests a name without using it', (command, flags) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'snippet-missing-'));
  const file = path.join(dir, 'snippets.json');
  const data = JSON.stringify([{ name: 'foo-bar', content: 'example', tags: [] }]);
  try {
    fs.writeFileSync(file, data);
    const result = spawnSync(process.execPath, [
      path.join(__dirname, '../src/cli.js'), command, 'foobar', ...flags,
    ], {
      env: { ...process.env, SNIPPET_VAULT_DIR: dir },
      encoding: 'utf8',
    });

    expect(result.status).toBe(1);
    expect(result.stderr).toContain('Did you mean: "foo-bar"?');
    expect(result.stderr).toContain('Use `snippet list`');
    expect(result.stdout).toBe('');
    expect(fs.readFileSync(file, 'utf8')).toBe(data);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
