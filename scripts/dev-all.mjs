import { spawn } from 'node:child_process'

const npmCommand = process.platform === 'win32' ? 'npm.cmd' : 'npm'
const processes = [
  spawn(npmCommand, ['run', 'dev'], { stdio: 'inherit', shell: true }),
  spawn(npmCommand, ['run', 'api'], { stdio: 'inherit', shell: true }),
]

let isShuttingDown = false

function stopProcesses() {
  if (isShuttingDown) return
  isShuttingDown = true

  for (const child of processes) {
    if (!child.killed) child.kill('SIGINT')
  }
}

process.on('SIGINT', stopProcesses)
process.on('SIGTERM', stopProcesses)

for (const child of processes) {
  child.on('error', (error) => {
    console.error('Failed to start a development process:', error)
    stopProcesses()
    process.exitCode = 1
  })

  child.on('exit', (code) => {
    if (!isShuttingDown && code !== 0) {
      console.error(`A development process exited with code ${code}.`)
      stopProcesses()
      process.exitCode = code ?? 1
    }
  })
}
