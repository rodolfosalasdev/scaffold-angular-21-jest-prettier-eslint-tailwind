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

function updateAngularJsonProjectName() {
  const fullPath = path.join(root, 'angular.json');
  if (!fs.existsSync(fullPath)) {
    console.warn('Arquivo não encontrado: angular.json');
    return;
  }

  const raw = fs.readFileSync(fullPath, 'utf8');
  let angularConfig;

  try {
    angularConfig = JSON.parse(raw);
  } catch (err) {
    console.error('Não foi possível fazer parse do angular.json como JSON.', err);
    return;
  }

  if (!angularConfig.projects || typeof angularConfig.projects !== 'object') {
    console.warn('angular.json não possui a chave "projects" esperada.');
    return;
  }

  const projectNames = Object.keys(angularConfig.projects);
  if (projectNames.length === 0) {
    console.warn('Nenhum projeto encontrado em angular.json.');
    return;
  }

  const oldName = projectNames[0];

  // Rename da chave do projeto, se necessário
  if (oldName !== kebabName && !angularConfig.projects[kebabName]) {
    angularConfig.projects[kebabName] = angularConfig.projects[oldName];
    delete angularConfig.projects[oldName];
  }

  const projectConfig = angularConfig.projects[kebabName] || angularConfig.projects[oldName];
  const serveConfigs = projectConfig?.architect?.serve?.configurations;

  if (serveConfigs && typeof serveConfigs === 'object') {
    for (const configName of Object.keys(serveConfigs)) {
      const config = serveConfigs[configName];
      if (config && typeof config.buildTarget === 'string') {
        const prefix = `${oldName}:`;
        if (config.buildTarget.startsWith(prefix)) {
          config.buildTarget = `${kebabName}:${config.buildTarget.slice(prefix.length)}`;
        }
      }
    }
  }

  fs.writeFileSync(fullPath, JSON.stringify(angularConfig, null, 2) + '\n', 'utf8');
  console.log('Atualizado: angular.json');
}

updateAngularJsonProjectName();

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
