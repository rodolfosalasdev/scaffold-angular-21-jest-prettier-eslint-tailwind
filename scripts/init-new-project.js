#!/usr/bin/env node
/**
 * Inicializa um novo projeto a partir deste template.
 * Uso: npm run init-project meu-novo-app
 *
 * Substitui "salas-app" / "SalasApp" pelos nomes do novo projeto em:
 * - package.json (name)
 * - angular.json (project id e referências)
 * - src/index.html (title)
 * - src/app/app.ts (título do signal)
 */

const fs = require('fs');
const path = require('path');

const rawName = process.argv[2];
if (!rawName || rawName.startsWith('-')) {
  console.error('Uso: npm run init-project <nome-do-projeto>');
  console.error('Exemplo: npm run init-project meu-app');
  process.exit(1);
}

const kebabName = rawName.replace(/\s+/g, '-').replace(/([a-z])([A-Z])/g, '$1-$2').toLowerCase();
const pascalName = kebabName
  .split(/[-_]/)
  .map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
  .join('');

const root = path.resolve(__dirname, '..');

function replaceInFile(filePath, replacements) {
  const fullPath = path.join(root, filePath);
  if (!fs.existsSync(fullPath)) {
    console.warn(`Arquivo não encontrado: ${filePath}`);
    return;
  }
  let content = fs.readFileSync(fullPath, 'utf8');
  for (const [from, to] of replacements) {
    content = content.split(from).join(to);
  }
  fs.writeFileSync(fullPath, content, 'utf8');
  console.log(`Atualizado: ${filePath}`);
}

replaceInFile('package.json', [
  ['"name": "salas-app"', `"name": "${kebabName}"`],
]);

replaceInFile('angular.json', [
  ['"salas-app"', `"${kebabName}"`],
]);

replaceInFile('src/index.html', [
  ['<title>SalasApp</title>', `<title>${pascalName}</title>`],
]);

replaceInFile('src/app/app.ts', [
  ["protected readonly title = signal('salas-app');", `protected readonly title = signal('${kebabName}');`],
]);

console.log('\nProjeto inicializado. Próximos passos:');
console.log('  1. npm install');
console.log('  2. npm start');
console.log('');
