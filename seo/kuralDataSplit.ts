import fs from 'fs';
import path from 'path';
import type {Plugin} from 'vite';

/**
 * Keeps the long பரிமேலழகர் (Parimelazhagar) commentary out of the main JavaScript bundle.
 * It is ~1.6 MB of the 4.3 MB kural data but is only shown when someone opens that commentary,
 * so it is published separately as /data/parimelazhagar.json and loaded on demand.
 *
 * - `import kurals from 'virtual:kurals-core'` gives all 1330 kurals without that field.
 * - /data/parimelazhagar.json maps kural number -> commentary (also served by the dev server).
 */
const VIRTUAL_ID = 'virtual:kurals-core';
const RESOLVED_ID = '\0' + VIRTUAL_ID;
const PARI_FILE = 'data/parimelazhagar.json';

function readKurals(): any[] {
  return JSON.parse(fs.readFileSync(path.resolve(process.cwd(), 'src/data/allKurals.json'), 'utf8'));
}

function split() {
  const pari: Record<number, string> = {};
  const core = readKurals().map((k) => {
    const {parimelazhagar, ...rest} = k.commentaries || {};
    if (parimelazhagar) pari[k.number] = parimelazhagar;
    return {...k, commentaries: rest};
  });
  return {core, pari};
}

export function kuralDataSplit(): Plugin {
  return {
    name: 'isaikural-kural-data-split',
    resolveId(id) {
      return id === VIRTUAL_ID ? RESOLVED_ID : null;
    },
    load(id) {
      if (id !== RESOLVED_ID) return null;
      this.addWatchFile(path.resolve(process.cwd(), 'src/data/allKurals.json'));
      return `export default ${JSON.stringify(split().core)};`;
    },
    generateBundle() {
      this.emitFile({type: 'asset', fileName: PARI_FILE, source: JSON.stringify(split().pari)});
    },
    configureServer(server) {
      server.middlewares.use('/' + PARI_FILE, (_req, res) => {
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        res.end(JSON.stringify(split().pari));
      });
    },
  };
}
