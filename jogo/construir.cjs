// Empacota o jogo num único HTML que abre direto no navegador: node construir.cjs
const esbuild = require('esbuild');
const fs = require('fs');
const path = require('path');
const aqui = __dirname;
const r = esbuild.buildSync({ entryPoints: [path.join(aqui, 'src/main.js')], bundle: true, minify: !process.argv.includes('--legivel'), format: 'iife', loader: { '.jpg': 'dataurl', '.bin': 'binary' }, write: false, legalComments: 'none', charset: 'utf8' });
const js = r.outputFiles[0].text.replace(/<\/script/g, '<\\/script');
const html = fs.readFileSync(path.join(aqui, 'index.template.html'), 'utf8').replace('/*JOGO*/', () => js);
fs.writeFileSync(path.join(aqui, 'AreiaViva.html'), html);
console.log('AreiaViva.html', (html.length / 1024).toFixed(0) + ' KB');
