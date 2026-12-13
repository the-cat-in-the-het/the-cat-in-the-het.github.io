import { spawnSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';

const require = createRequire(import.meta.url);
const ffmpeg = require('@ffmpeg-installer/ffmpeg').path;
const input = process.argv[2];

if (!input) {
  console.error('Usage: node scripts/prepare-video.mjs <input-video>');
  process.exit(1);
}

const outputDir = resolve('public/media');
mkdirSync(outputDir, { recursive: true });

const mp4 = resolve(outputDir, 'cattale-cafe.mp4');
const webm = resolve(outputDir, 'cattale-cafe.webm');
const poster = resolve(outputDir, 'cattale-cafe-poster.jpg');

const filter = [
  '[0:v]fps=30,split=3[body][tail][head]',
  '[body]trim=start=1:end=9,setpts=PTS-STARTPTS[b]',
  '[tail]trim=start=9:end=10,setpts=PTS-STARTPTS[t]',
  '[head]trim=start=0:end=1,setpts=PTS-STARTPTS[h]',
  '[t][h]blend=all_expr=\'A*(1-T)+B*T\'[x]',
  '[b][x]concat=n=2:v=1:a=0,format=yuv420p[out]',
].join(';');

function run(args) {
  const result = spawnSync(ffmpeg, args, { stdio: 'inherit' });
  if (result.status !== 0) process.exit(result.status ?? 1);
}

run([
  '-hide_banner', '-y', '-ss', '2', '-t', '10', '-i', resolve(input),
  '-filter_complex', filter, '-map', '[out]', '-an',
  '-c:v', 'libx264', '-preset', 'slow', '-crf', '19', '-maxrate', '6M', '-bufsize', '12M',
  '-movflags', '+faststart', mp4,
]);

run([
  '-hide_banner', '-y', '-i', mp4, '-an',
  '-c:v', 'libvpx-vp9', '-b:v', '0', '-crf', '28',
  '-row-mt', '1', webm,
]);

run([
  '-hide_banner', '-y', '-i', mp4, '-frames:v', '1',
  '-q:v', '2', poster,
]);

console.log(`Created:\n${mp4}\n${webm}\n${poster}`);
