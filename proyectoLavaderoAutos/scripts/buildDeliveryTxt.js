const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const outputPath = path.join(
  root,
  'src',
  'documentacion',
  'Documentacion final Lavadero',
  'EquipoXX_Codigo.txt',
);
const commit = process.argv[2] || '[COMMIT_H1]';

const excludedDirectories = new Set([
  'node_modules',
  'dist',
  'coverage',
  '.git',
  'openspec',
  '.opencode',
  '.cursor',
  'figuras',
  'imagenes',
]);
const excludedFiles = new Set([
  '.env',
  'package-lock.json',
  'AGENTS.md',
]);
const includedExtensions = new Set([
  '.js',
  '.jsx',
  '.mjs',
  '.cjs',
  '.css',
  '.html',
  '.json',
  '.sql',
  '.md',
  '.example',
]);

function walk(directory) {
  const entries = fs.readdirSync(directory, { withFileTypes: true });
  const files = [];

  for (const entry of entries) {
    const fullPath = path.join(directory, entry.name);
    const relativePath = path.relative(root, fullPath).replaceAll('\\', '/');

    if (entry.isDirectory()) {
      if (excludedDirectories.has(entry.name)) {
        continue;
      }
      if (relativePath === 'src/documentacion') {
        continue;
      }
      files.push(...walk(fullPath));
      continue;
    }

    if (excludedFiles.has(entry.name)) {
      continue;
    }

    if (!includedExtensions.has(path.extname(entry.name))) {
      continue;
    }

    files.push({ fullPath, relativePath });
  }

  return files;
}

function manifest() {
  return [
    '===== MANIFIESTO DE RECURSOS BINARIOS =====',
    'Los archivos binarios no se pegan en este TXT. Estan incluidos en el repositorio y son',
    'necesarios para ejecutar el proyecto o para el informe:',
    '',
    '- src/frontend/src/assets/auto.png: icono de vehiculo usado por login, cliente y vehiculo.',
    '- src/frontend/src/assets/burbujas.png: icono decorativo usado por login y lavados.',
    '- src/frontend/src/assets/usuario.png: icono de usuario usado por cliente y login.',
    '- src/documentacion/Modelo Datos/Modelo de Datos.png: modelo de datos incluido en el informe.',
    '- src/documentacion/Esquema Base Datos/Esquema Base Datos.png: esquema incluido en el informe.',
    '- src/documentacion/Prototipado/: prototipos por pantalla incluidos en el informe.',
    '- src/documentacion/Documentacion final Lavadero/figuras/figura-01.png a figura-10.png: capturas de los recorridos.',
    '',
    'Obtenerlos: clonar el repositorio https://github.com/negroUrrets/LavAutos-oPreto.git o',
    'copiar la carpeta src/frontend/src/assets y src/documentacion desde la entrega del equipo.',
    '===== FIN MANIFIESTO =====',
    '',
  ].join('\n');
}

function main() {
  const files = walk(root).sort((a, b) => a.relativePath.localeCompare(b.relativePath));
  const parts = [
    'PROYECTO: LavAutos oPreto - Sistema de gestion de lavadero de vehiculos',
    'EQUIPO: [EquipoXX]',
    'VERSION: entrega-final',
    `COMMIT: ${commit}`,
    'PARTE: 1 de 1',
    '',
  ];

  let lineCount = 0;

  for (const file of files) {
    const content = fs.readFileSync(file.fullPath, 'utf8').replace(/\r\n/g, '\n');
    lineCount += content.split('\n').length;
    parts.push(`===== INICIO ARCHIVO: ${file.relativePath} =====`);
    parts.push(content.endsWith('\n') ? content.slice(0, -1) : content);
    parts.push(`===== FIN ARCHIVO: ${file.relativePath} =====`);
    parts.push('');
  }

  parts.push(manifest());

  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  fs.writeFileSync(outputPath, parts.join('\n'), 'utf8');

  console.log(`TXT generado: ${outputPath}`);
  console.log(`Archivos: ${files.length}; Lineas: ${lineCount}`);
}

main();
