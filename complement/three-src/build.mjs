import {build} from 'esbuild';
import {fileURLToPath} from 'node:url';
const entry=fileURLToPath(new URL('./labs.js',import.meta.url));
await build({entryPoints:[entry],outfile:fileURLToPath(new URL('../three-labs.js',import.meta.url)),bundle:true,format:'esm',target:'es2020',minify:true,legalComments:'linked',logLevel:'info'});
