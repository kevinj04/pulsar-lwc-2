import path from 'node:path';
import lwc from '@lwc/rollup-plugin';
import { defineConfig } from 'vite';

const rootDir = path.resolve(process.cwd(), 'pulsar-app');
const lwcDir = path.resolve(process.cwd(), 'force-app/main/default/lwc');

export default defineConfig({
  root: rootDir,
  plugins: [
    lwc({
      rootDir: rootDir,
      include: [`${lwcDir}/**/*`],
      enableStaticContentOptimization: false,
      modules: [{ dir: lwcDir }]
    })
  ],
  resolve: {
    alias: {
      'c/dataAdapter': path.resolve(lwcDir, 'dataAdapter/dataAdapter.js'),
      'c/pulsarDataAdapter': path.resolve(lwcDir, 'pulsarDataAdapter/pulsarDataAdapter.js'),
      'c/recordDetailApp': path.resolve(lwcDir, 'recordDetailApp/recordDetailApp.js'),
      'c/recordDetailView': path.resolve(lwcDir, 'recordDetailView/recordDetailView.js'),
      'c/sharedModels': path.resolve(lwcDir, 'sharedModels/sharedModels.js'),
      'c/sharedRecordService': path.resolve(lwcDir, 'sharedRecordService/sharedRecordService.js')
    }
  },
  build: {
    outDir: path.resolve(process.cwd(), 'dist/pulsar-app'),
    emptyOutDir: true
  }
});
