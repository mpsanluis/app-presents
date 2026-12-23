// Genera src/data/usuarios.json, src/data/reservados.json y src/data/familias.json a partir de la
// carpeta privado/ (que nunca se sube a GitHub).
// Uso: node scripts/generar-datos-protegidos.mjs
import { readFile, writeFile } from 'node:fs/promises'
import { resumenCredenciales, resumenNombre, cifrar } from '../src/lib/cripto.js'

const usuarios = JSON.parse(await readFile('privado/usuarios.json', 'utf8'))
const resumenes = []
for (const [u, c] of usuarios) resumenes.push(await resumenCredenciales(u, c))
await writeFile('src/data/usuarios.json', JSON.stringify(resumenes.sort(), null, 1) + '\n')

// Nombres reservados: nadie puede crear con el registro libre un usuario con el nombre de uno de estos (RF-110)
const reservados = []
for (const [u] of usuarios) reservados.push(await resumenNombre(u))
await writeFile('src/data/reservados.json', JSON.stringify(reservados.sort(), null, 1) + '\n')

const familias = JSON.parse(await readFile('privado/familias.json', 'utf8'))
const cifradas = []
for (const f of familias) {
  const { palabraClave, ...contenido } = f
  cifradas.push(await cifrar(palabraClave, contenido))
}
await writeFile('src/data/familias.json', JSON.stringify(cifradas, null, 1) + '\n')
console.log(`Usuarios: ${resumenes.length}. Familias: ${cifradas.length}.`)
