// Example tombstone for a deliberately removed public URL.
export function GET() {
  return new Response(`<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Page removed</title></head><body><main><h1>Page removed</h1>
<p>This page has been permanently removed.</p><a href="/">Home</a></main></body></html>`, {
    status: 410,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "X-Robots-Tag": "noindex, nofollow",
    },
  });
}
