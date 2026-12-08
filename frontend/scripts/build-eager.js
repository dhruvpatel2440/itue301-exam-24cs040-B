// Build the same app with only the DoctorPanel import changed, for an honest baseline.
import { readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
const path = new URL('../src/App.jsx', import.meta.url);
const original = readFileSync(path, 'utf8');
try {
  writeFileSync(path, original.replace("const DoctorPanel = lazy(() => import('./pages/DoctorPanel'));", "import DoctorPanel from './pages/DoctorPanel';"));
  execFileSync(process.execPath, ['node_modules/vite/bin/vite.js', 'build', '--outDir', 'dist-eager'], { stdio: 'inherit' });
} finally {
  writeFileSync(path, original);
}
