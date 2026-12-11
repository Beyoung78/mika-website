/**
 * mikamontero.com serves its pages as static files. This small script only
 * runs for sound and video files (see run_worker_first in wrangler.jsonc):
 * iPhones ask for media in pieces ("Range" requests) and refuse to play a song
 * when the server answers with the whole file, which is what static files on
 * Workers do by themselves. Here the requested piece is cut out and sent back.
 */
export default {
  async fetch(request, env) {
    const range = request.headers.get("Range");
    if ((request.method !== "GET" && request.method !== "HEAD") || !range) {
      const res = await env.ASSETS.fetch(request);
      if (res.status !== 200) return res;
      const headers = new Headers(res.headers);
      headers.set("Accept-Ranges", "bytes");
      return new Response(res.body, { status: 200, headers });
    }

    // the whole file, without the Range and conditional headers
    const plain = new Headers(request.headers);
    for (const h of ["Range", "If-Range", "If-None-Match", "If-Modified-Since"]) plain.delete(h);
    const res = await env.ASSETS.fetch(new Request(request.url, { method: "GET", headers: plain }));
    if (res.status !== 200) return res;

    const headers = new Headers(res.headers);
    headers.set("Accept-Ranges", "bytes");
    headers.delete("Content-Encoding");

    // a piece cut from another version of the file must not be glued on
    const ifRange = request.headers.get("If-Range");
    const etag = res.headers.get("ETag");
    const m = /^bytes=(\d*)-(\d*)$/.exec(range.trim());
    if (!m || (m[1] === "" && m[2] === "") || (ifRange && ifRange !== etag)) {
      return new Response(request.method === "HEAD" ? null : res.body, { status: 200, headers });
    }

    const buf = await res.arrayBuffer();
    const size = buf.byteLength;
    let start;
    let end;
    if (m[1] === "") {
      const n = Number(m[2]);
      start = Math.max(0, size - n);
      end = size - 1;
      if (n === 0) start = size;
    } else {
      start = Number(m[1]);
      end = m[2] === "" ? size - 1 : Math.min(Number(m[2]), size - 1);
    }
    if (start >= size || start > end) {
      headers.set("Content-Range", `bytes */${size}`);
      headers.delete("Content-Length");
      return new Response(null, { status: 416, headers });
    }
    headers.set("Content-Range", `bytes ${start}-${end}/${size}`);
    headers.set("Content-Length", String(end - start + 1));
    return new Response(request.method === "HEAD" ? null : buf.slice(start, end + 1), { status: 206, headers });
  },
};
