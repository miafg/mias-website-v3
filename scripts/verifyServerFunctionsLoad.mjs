import { readdir } from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const compiledApiDirectory = path.resolve('.server-build/api');
const HTTP_METHOD_EXPORTS = ['GET', 'POST'];

async function findCompiledFunctionFiles(directory) {
  const directoryEntries = await readdir(directory, { withFileTypes: true });
  const nestedFiles = await Promise.all(
    directoryEntries.map((directoryEntry) => {
      const entryPath = path.join(directory, directoryEntry.name);
      if (directoryEntry.isDirectory()) return findCompiledFunctionFiles(entryPath);
      return entryPath.endsWith('.js') ? [entryPath] : [];
    }),
  );
  return nestedFiles.flat();
}

const compiledFunctionFiles = await findCompiledFunctionFiles(compiledApiDirectory);
const failures = [];

for (const compiledFunctionFile of compiledFunctionFiles) {
  const relativeFunctionPath = path.relative(process.cwd(), compiledFunctionFile);
  try {
    const functionModule = await import(pathToFileURL(compiledFunctionFile).href);
    const exportedHandlers = HTTP_METHOD_EXPORTS.filter(
      (methodName) => typeof functionModule[methodName] === 'function',
    );
    if (exportedHandlers.length === 0) throw new Error('exports no GET or POST handler');
    console.log(`✓ ${relativeFunctionPath} (${exportedHandlers.join(', ')})`);
  } catch (loadError) {
    failures.push(relativeFunctionPath);
    console.error(`✗ ${relativeFunctionPath}: ${loadError.message}`);
  }
}

const healthModule = await import(pathToFileURL(path.join(compiledApiDirectory, 'health.js')).href);
const healthResponse = await healthModule.GET();
const healthReport = await healthResponse.json();
if (healthResponse.status !== 200 || healthReport.ok !== true) failures.push('health response');
else console.log('✓ GET /api/health responds 200');

if (failures.length > 0) {
  console.error(`\n${failures.length} server function check(s) failed.`);
  process.exit(1);
}
