'use strict'

const http = require('http')
const zlib = require('zlib')
const got = require('got').default
const test = require('ava').default

const contentLength = require('..')

const listen = (t, handler) =>
  new Promise(resolve => {
    const server = http.createServer(handler)
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address()
      t.teardown(() => server.close())
      resolve(`http://127.0.0.1:${port}`)
    })
  })

test('.fromUrl', async t => {
  const body = Buffer.from('hello-from-url')
  const url = await listen(t, (req, res) => {
    if (req.url === '/missing') {
      res.writeHead(404, { 'content-length': '0' })
      return res.end()
    }
    res.writeHead(200, {
      'content-type': 'text/plain',
      'content-length': String(body.length)
    })
    res.end(body)
  })

  t.is(await contentLength(`${url}/missing`), 0)
  t.is(await contentLength(`${url}/file`), body.length)
})

test('.fromUrl uses Content-Range total on 206', async t => {
  const body = Buffer.from('0123456789')
  const url = await listen(t, (req, res) => {
    res.writeHead(206, {
      'content-type': 'text/plain',
      'accept-ranges': 'bytes',
      'content-range': `bytes 0-0/${body.length}`,
      'content-length': '1'
    })
    res.end(body.subarray(0, 1))
  })

  t.is(
    await contentLength(`${url}/file`, { headers: { Range: 'bytes=0-0' } }),
    body.length
  )
})

test('.fromDataUri', async t => {
  const dataUri =
    'data:image/png;base64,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'
  t.is(await contentLength.fromDataUri(dataUri), 2909)
})

test('routes charset+base64 data URIs to fromDataUri', async t => {
  const uri = 'data:text/plain;charset=UTF-8;base64,SGVsbG8='
  t.is(await contentLength(uri), 5)
})

test('.fromResponse ignores unknown Content-Range total', async t => {
  t.is(
    await contentLength.fromResponse({
      headers: {
        'content-range': 'bytes */*',
        'content-length': '100'
      }
    }),
    100
  )
  t.is(
    await contentLength.fromResponse({
      headers: { 'content-range': 'bytes 0-0/*' }
    }),
    undefined
  )
})

// reachable-url's Range probe (and GitHub) answers `bytes 0-0/*` with
// Content-Length: 1. That 1 is the selected byte, not the resource.
test('.fromResponse does not treat a 206 partial length as the resource size', async t => {
  t.is(
    await contentLength.fromResponse({
      headers: {
        'content-range': 'bytes 0-0/*',
        'content-length': '1'
      },
      body: Buffer.from('x')
    }),
    undefined
  )
})

test('.fromUrl does not treat a 206 partial length as the resource size', async t => {
  const body = Buffer.from('x')
  const url = await listen(t, (req, res) => {
    res.writeHead(206, {
      'content-type': 'text/plain',
      'accept-ranges': 'bytes',
      'content-range': 'bytes 0-0/*',
      'content-length': '1'
    })
    res.end(body)
  })

  t.is(
    await contentLength(`${url}/file`, { headers: { Range: 'bytes=0-0' } }),
    undefined
  )
})

test('.fromResponse headers', async t => {
  const body = Buffer.from('0123456789')
  const url = await listen(t, (req, res) => {
    res.writeHead(206, {
      'content-type': 'text/plain',
      'accept-ranges': 'bytes',
      'content-range': `bytes 0-0/${body.length}`,
      'content-length': '1'
    })
    res.end(body.subarray(0, 1))
  })

  const res = await got(`${url}/file`, {
    headers: { Range: 'bytes=0-0' }
  })

  t.is(res.statusCode, 206)
  t.is(await contentLength.fromResponse(res), body.length)
})

test('.fromResponse headers (Web API)', async t => {
  const body = Buffer.from('web-api-body')
  const url = await listen(t, (req, res) => {
    res.writeHead(200, {
      'content-type': 'text/plain',
      'content-length': String(body.length)
    })
    res.end(body)
  })

  const res = await fetch(`${url}/file`)
  t.is(await contentLength.fromResponse(res), body.length)
})

test('.fromResponse body', async t => {
  const body = Buffer.from('payload-without-length-header')
  t.is(
    await contentLength.fromResponse({
      headers: {},
      body
    }),
    body.length
  )
})

test('.fromResponse body (Web API)', async t => {
  const body = Buffer.from('web-api-payload')
  const url = await listen(t, (req, res) => {
    res.writeHead(200, {
      'content-type': 'text/plain',
      'content-length': String(body.length)
    })
    res.end(body)
  })

  const res = await fetch(`${url}/file`)
  const headers = new Headers(res.headers)
  headers.delete('content-length')
  const modifiedRes = new Response(res.body, { headers })
  t.is(await contentLength.fromResponse(modifiedRes), body.length)
})

const TEXT = 'é'.repeat(5000)
const GZIPPED = zlib.gzipSync(TEXT)

const listenGzip = t =>
  listen(t, (req, res) => {
    res.writeHead(200, {
      'Access-Control-Expose-Headers': 'content-length',
      'Content-Encoding': 'gzip',
      'Content-Length': String(GZIPPED.length),
      'Cache-Control': 'max-age=60'
    })
    res.end(GZIPPED)
  })

test('.fromUrl reports the transferred Content-Length of a compressed response', async t => {
  const url = await listenGzip(t)
  t.is(await contentLength(url), GZIPPED.length)
})

test('.fromResponse reports the transferred Content-Length of a compressed response', async t => {
  const url = await listenGzip(t)
  t.is(await contentLength.fromResponse(await got(url)), GZIPPED.length)
})

test('.fromResponse reports the transferred Content-Length of a cached compressed response', async t => {
  const url = await listenGzip(t)
  const cache = new Map()
  await got(url, { cache })
  const res = await got(url, { cache })

  t.true(res.isFromCache)
  t.is(await contentLength.fromResponse(res), GZIPPED.length)
  t.is(await contentLength(url, { cache }), GZIPPED.length)
})

test('.fromResponse counts the bytes of a text body, not its characters', async t => {
  t.is(
    await contentLength.fromResponse({ headers: {}, body: TEXT }),
    Buffer.byteLength(TEXT)
  )
})

test('.fromResponse counts the raw bytes of a body decoded from binary', async t => {
  const rawBody = Buffer.from([0xff, 0xfe, 0xfd])
  const url = await listen(t, (req, res) => {
    res.write(rawBody)
    res.end()
  })

  t.is(await contentLength.fromResponse(await got(url)), rawBody.length)
})

test('.fromResponse reports the transferred Content-Length of a revalidated compressed response', async t => {
  const url = await listen(t, (req, res) => {
    if (req.headers['if-none-match']) {
      res.writeHead(304, { etag: '"v1"' })
      return res.end()
    }
    res.writeHead(200, {
      'content-encoding': 'gzip',
      'content-length': String(GZIPPED.length),
      'cache-control': 'no-cache',
      etag: '"v1"'
    })
    res.end(GZIPPED)
  })
  const cache = new Map()
  await got(url, { cache })
  const res = await got(url, { cache })

  t.true(res.isFromCache)
  t.is(await contentLength.fromResponse(res), GZIPPED.length)
})

test('.fromResponse prefers the Content-Length in headers', async t => {
  t.is(
    await contentLength.fromResponse({
      headers: { 'content-length': '10' },
      rawHeaders: ['content-length', '20']
    }),
    10
  )
})

test('.fromResponse returns undefined without a length or a body', async t => {
  t.is(await contentLength.fromResponse({ headers: {} }), undefined)
})
