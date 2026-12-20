// 交易所中转：零依赖，Node 18+ 内置 fetch
const http = require('node:http')

const SECRET = process.env.SECRET || 'daxiaa2029'   // ← 换成你自己的随机串
const ORIGINS = {
  okx: 'https://www.okx.com',
  binance: 'https://api.binance.com',
  fapi: 'https://fapi.binance.com',
}
const SKIP_HEADERS = new Set(['host', 'content-length', 'connection', 'accept-encoding'])

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url || '/', 'http://localhost')
  if (url.pathname === '/' || url.pathname === '/healthz') {
    res.writeHead(200, { 'content-type': 'text/plain' })
    res.end('relay ok')
    return
  }
  const prefix = '/' + SECRET + '/'
  if (!url.pathname.startsWith(prefix)) {
    res.writeHead(404, { 'content-type': 'text/plain' })
    res.end('not found')
    return
  }
  const rest = url.pathname.slice(prefix.length)
  const slash = rest.indexOf('/')
  const kind = slash  {
  console.log('relay listening on ' + (process.env.PORT || 3000))
})
 
