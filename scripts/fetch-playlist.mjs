import { execFileSync } from 'child_process'
import fs from 'fs'
import path from 'path'

const playlistUrl = 'https://www.youtube.com/playlist?list=PLkJDOalSZDHGS33zS3mC2HYR7iwkkQfws'
const outFile = path.join(process.cwd(), 'content', 'courses', 'bipm-playlist.json')

const raw = execFileSync(
  'yt-dlp',
  ['-J', '--flat-playlist', '--no-warnings', playlistUrl],
  { encoding: 'utf-8', maxBuffer: 20 * 1024 * 1024 }
)

const data = JSON.parse(raw)
const videos = (data.entries || [])
  .filter((entry) => entry && entry.id)
  .map((entry, index) => ({
    episode: entry.playlist_index ?? index + 1,
    id: entry.id,
    title: entry.title,
    url: entry.url?.startsWith('http')
      ? entry.url
      : `https://www.youtube.com/watch?v=${entry.id}`,
  }))

fs.mkdirSync(path.dirname(outFile), { recursive: true })
fs.writeFileSync(outFile, `${JSON.stringify({ playlist: playlistUrl, videos }, null, 2)}\n`)

console.log(`Wrote ${videos.length} videos to ${path.relative(process.cwd(), outFile)}`)
