import http from 'node:http'

const PORT = Number(process.env.PORT || 8080)
const TOKEN = (process.env.RELAY_TOKEN || '').trim()

const server = http.createServer(async (req, res) => {
  const url = req.url || '/'
  if (url === '/' || url === '/health') {
    res.writeHead(200, { 'content-type': 'application/json; charset=utf-8' })
    return res.end(JSON.stringify({ ok: true, ts: Date.now() }))
  }
  if (TOKEN && req.headers['x-relay-token'] !== TOKEN) {
    res.writeHead(401, { 'content-type': 'application/json; charset=utf-8' })
    return res.end(JSON.stringify({ ok: false, error: 'relay token required' }))
  }
  const base = url.startsWith('/fapi/')
    ? 'https://fapi.binance.com'
    : url.startsWith('/api/v3/') || url.startsWith('/api/v1/')
      ? 'https://api.binance.com'
      : url.startsWith('/api/v5/')
        ? 'https://www.okx.com'
        : ''
  if (!base) {
    res.writeHead(404, { 'content-type': 'application/json; charset=utf-8' })
    return res.end(JSON.stringify({ ok: false, error: 'unsupported path' }))
  }
  const chunks = []
  for await (const chunk of req) chunks.push(chunk)
  const body = chunks.length ? Buffer.concat(chunks) : undefined
  const headers = { 'user-agent': 'zhibi-quant-relay/1.0', accept: 'application/json' }
  for (const key of ['x-mbx-apikey', 'content-type', 'ok-access-key', 'ok-access-sign', 'ok-access-timestamp', 'ok-access-passphrase', 'x-simulated-trading']) {
    if (req.headers[key]) headers[key] = String(req.headers[key])
  }
  try {
    const upstream = await fetch(`${base}${url}`, {
      method: req.method,
      headers,
      body: req.method === 'GET' || req.method === 'HEAD' ? undefined : body,
      signal: AbortSignal.timeout(12000),
    })
    const text = await upstream.text()
    res.writeHead(upstream.status, { 'content-type': 'application/json; charset=utf-8' })
    return res.end(text)
  } catch (error) {
    res.writeHead(502, { 'content-type': 'application/json; charset=utf-8' })
    return res.end(JSON.stringify({ ok: false, error: `upstream failed: ${error?.message || 'unknown'}` }))
  }
})

server.listen(PORT, () => console.log(`market relay listening on ${PORT}`))
