var http = require('node:http')
var SECRET = process.env.SECRET || 'daxiaa2029'
var ORIGINS = {
  okx: 'https://www.okx.com',
  binance: 'https://api.binance.com',
  fapi: 'https://fapi.binance.com'
}

function handler(req, res) {
  var u = new URL(req.url || '/', 'http://x')
  var pre = '/' + SECRET + '/'
  if (u.pathname.startsWith(pre) === false) {
    var code = u.pathname === '/' ? 200 : 404
    res.writeHead(code, { 'content-type': 'text/plain' })
    res.end(code === 200 ? 'relay ok' : 'not found')
    return
  }
  var rest = u.pathname.slice(pre.length)
  var idx = rest.indexOf('/')
  var kind = idx === -1 ? rest : rest.slice(0, idx)
  var path = idx === -1 ? '/' : rest.slice(idx)
  var origin = ORIGINS[kind]
  if (origin === undefined) {
    res.writeHead(404, { 'content-type': 'text/plain' })
    res.end('unknown exchange')
    return
  }
  var chunks = []
  req.on('data', function (c) { chunks.push(c) })
  req.on('end', function () {
    var headers = Object.assign({}, req.headers)
    delete headers.host
    delete headers['content-length']
    delete headers.connection
    var noBody = req.method === 'GET' || req.method === 'HEAD'
    fetch(origin + path + u.search, {
      method: req.method,
      headers: headers,
      body: noBody ? undefined : Buffer.concat(chunks)
    }).then(function (r) {
      return r.arrayBuffer().then(function (buf) {
        res.writeHead(r.status, {
          'content-type': r.headers.get('content-type') || 'application/json',
          'access-control-allow-origin': '*'
        })
        res.end(Buffer.from(buf))
      })
    }).catch(function (e) {
      res.writeHead(502, { 'content-type': 'application/json' })
      res.end(JSON.stringify({ code: 'relay_error', msg: String(e.message) }))
    })
  })
}

http.createServer(handler).listen(process.env.PORT || 3000)
