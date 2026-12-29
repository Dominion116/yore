import { execFile } from 'node:child_process'
import { FAKE } from './services'

/*
 * A Sprite falls asleep 30 seconds after its last visitor leaves, even if the server is still working. Yore holds
 * it awake during an interview and until the work that follows is done. It then lets go, because time awake costs money.
 */
const COMMAND = process.env.YORE_KEEP_AWAKE ?? (FAKE ? '' : 'sprite-env keep-awake')
const HOLD = 10 * 60_000

let heldUntil = 0
let asking = false
let unavailable = !COMMAND

export function keepAwake(needed: boolean) {
  const left = heldUntil - Date.now()
  if (unavailable || asking || (needed ? left > HOLD / 2 : left <= 0)) return
  const [command, ...rest] = COMMAND.split(' ')
  asking = true
  execFile(command, [...rest, ...(needed ? ['--for', `${HOLD / 60_000}m`] : ['--release'])], { timeout: 10_000 }, (error) => {
    asking = false
    if (!error) heldUntil = needed ? Date.now() + HOLD : 0
    else {
      // On a computer that isn't a Sprite, there is nothing to hold.
      unavailable = error.code === 'ENOENT'
      console.error('staying awake failed:', error.message.split('\n')[0])
    }
  })
}
