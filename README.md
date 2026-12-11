# mika-website

Website for mikamontero.com.

- `public/` is the finished site (static Next.js export). Every push to `main` deploys it automatically via Cloudflare Workers Builds (`npx wrangler deploy`).
- `worker.js` only handles sound and video files under `/media/` and answers the byte-range requests iPhones send; everything else is served as plain static files.
- The source code (Next.js project) lives on Björn's Mac in `Downloads/Mika/Website/mikamontero-live`. After `next build` there, copy `out/` into `public/` here and push.

## Jukebox

- The jukebox plays the first 45 seconds of every song (`public/media/jukebox/songs/a01–a18.mp3` for *Fight Night*, `b01–b15.mp3` for *No Angel. No Apology.*), cut from the album masters, loudness-matched and faded out.
- Picking a song starts the record-change film (`media/jukebox/change.mp4`) on every device, also with "reduce motion" switched on; the song is held at 0:00 until the needle is down.
