import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { generateCopyFromRequest } from './src/server/generateCopy.ts'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const distDir = path.join(__dirname, 'dist')
const port = Number(process.env.PORT || 3000)

function sendJson(response, statusCode, body) {
  response.writeHead(statusCode, { 'Content-Type': 'application/json; charset=utf-8' })
  response.end(JSON.stringify(body))
}

async function readJsonBody(request) {
  const chunks = []

  for await (const chunk of request) {
    chunks.push(chunk)
  }

  const raw = Buffer.concat(chunks).toString('utf8')
  return raw ? JSON.parse(raw) : {}
}

async function serveStatic(response, requestPath) {
  const target = requestPath === '/' ? 'index.html' : requestPath.replace(/^\//, '')
  const filePath = path.join(distDir, target)

  try {
    const file = await readFile(filePath)
    const extension = path.extname(filePath)
    const contentType =
      extension === '.html'
        ? 'text/html; charset=utf-8'
        : extension === '.js'
          ? 'text/javascript; charset=utf-8'
          : extension === '.css'
            ? 'text/css; charset=utf-8'
            : extension === '.svg'
              ? 'image/svg+xml'
              : extension === '.png'
                ? 'image/png'
                : 'application/octet-stream'

    response.writeHead(200, { 'Content-Type': contentType })
    response.end(file)
    return true
  } catch {
    return false
  }
}

const server = createServer(async (request, response) => {
  const url = new URL(request.url || '/', `http://${request.headers.host}`)

  if (request.method === 'POST' && url.pathname === '/api/generate-copy') {
    try {
      const body = await readJsonBody(request)
      const result = await generateCopyFromRequest(body, {
        apiKey: process.env.OPENAI_API_KEY || '',
        model: process.env.OPENAI_MODEL,
        baseUrl: process.env.OPENAI_BASE_URL,
      })

      sendJson(response, 200, result)
    } catch (error) {
      sendJson(response, 500, {
        error: error instanceof Error ? error.message : '生成失败，请稍后重试。',
      })
    }

    return
  }

  if (await serveStatic(response, url.pathname)) {
    return
  }

  const hasFileExtension = path.extname(url.pathname) !== ''

  if (!hasFileExtension) {
    const indexHtml = await readFile(path.join(distDir, 'index.html'))
    response.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' })
    response.end(indexHtml)
    return
  }

  response.writeHead(404)
  response.end('Not Found')
})

server.listen(port, () => {
  console.log(`Server listening on http://localhost:${port}`)
})
