'use strict'

const dataUri = require('data-uri-utils')
const got = require('got').default.extend({ throwHttpErrors: false })

const finiteLength = value => {
  if (!value) return
  const parsed = Number(value)
  if (Number.isFinite(parsed)) return parsed
}

const normalizeHeaders = headers =>
  headers?.entries ? Object.fromEntries(headers) : headers || {}

// `Content-Range: bytes 0-0/*` is a complete 206 whose total is unknown.
// Content-Length then names the selected range (often 1), not the resource.
const isSatisfiedUnknownRange = headers => {
  const range = normalizeHeaders(headers)['content-range']
  return typeof range === 'string' && /bytes\s+\d+-\d+\s*\/\s*\*/i.test(range)
}

// Decompression removes `content-length` from `headers`. A network response
// keeps it in `rawHeaders`, a cached one only in its `cachePolicy`.
const transferLength = ({ rawHeaders = [], cachePolicy }) => {
  const index = rawHeaders.findIndex(
    (entry, position) =>
      position % 2 === 0 && entry.toLowerCase() === 'content-length'
  )
  if (index !== -1) return rawHeaders[index + 1]
  return cachePolicy?.responseHeaders()['content-length']
}

const bodyByteLength = body =>
  typeof body === 'string' ? Buffer.byteLength(body) : body?.length

const fromHeaders = res => {
  const normalized = normalizeHeaders(res.headers)

  const fromRange = finiteLength(normalized['content-range']?.split('/').pop())
  if (fromRange !== undefined) return fromRange
  if (isSatisfiedUnknownRange(normalized)) return
  return finiteLength(normalized['content-length'] ?? transferLength(res))
}

const fromUrl = (url, opts) =>
  new Promise((resolve, reject) => {
    const stream = got.stream(url, opts)
    let byteLength = 0

    stream
      .on('data', buffer => (byteLength += buffer.byteLength))
      .on('response', res => {
        // Must stay sync: await here lets 'end' resolve first on a small 206
        // body and return the partial byte count instead of the range total.
        const contentLength = fromHeaders(res)
        if (contentLength !== undefined) {
          resolve(contentLength)
          stream.destroy()
          return
        }
        // Same 206 shape reachable-url / GitHub emit: do not count the
        // selected byte and call that the resource size.
        if (isSatisfiedUnknownRange(res.headers)) {
          resolve(undefined)
          stream.destroy()
        }
      })
      .on('error', reject)
      .on('end', () => resolve(byteLength))
  })

const fromDataUri = data => dataUri.toBuffer(data).byteLength

const fromResponse = async res => {
  const fromHeader = fromHeaders(res)
  if (fromHeader !== undefined) return fromHeader
  // reachable-url leaves this 206 intact; the 1-byte body is not the size.
  if (isSatisfiedUnknownRange(res.headers)) return
  const bodyLength = bodyByteLength(res.rawBody ?? res.body)
  if (bodyLength !== undefined) return bodyLength
  if (!res.clone) return undefined

  return (await res.clone().arrayBuffer()).byteLength
}

// Prefix fallback: test() can miss a valid data: form; got cannot handle the scheme.
const isDataUri = input =>
  typeof input === 'string' && (dataUri.test(input) || /^data:/i.test(input))

const getContentLength = (input, opts) => {
  if (isDataUri(input)) return fromDataUri(input)
  if (typeof input === 'string') return fromUrl(input, opts)
  return fromResponse(input, opts)
}

module.exports = getContentLength
module.exports.fromUrl = fromUrl
module.exports.fromDataUri = fromDataUri
module.exports.fromResponse = fromResponse
