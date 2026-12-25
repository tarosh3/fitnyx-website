import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js'
import { ownsBlog } from '../server/access.js'
import { createConnector } from '../server/connector.js'

// Claude connects here. Every request stands alone, so there is no session.
export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store')
  if (!ownsBlog(req)) {
    res.setHeader('WWW-Authenticate', 'Bearer')
    return res.status(401).json({ error: 'A valid key is required' })
  }
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return res.status(405).json({ error: 'Method not allowed' })
  }
  const connector = createConnector()
  const transport = new StreamableHTTPServerTransport({
    sessionIdGenerator: undefined,
    enableJsonResponse: true,
  })
  res.on('close', () => {
    transport.close()
    connector.close()
  })
  await connector.connect(transport)
  await transport.handleRequest(req, res, req.body)
}
