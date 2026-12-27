import type { IncomingMessage, ServerResponse } from 'node:http'
import type { Context } from '@deepseek-ai/cordis'
import type {} from '@deepseek-ai/dsh-client-connection'

/** Require the Host's authenticated owner before reading account state or controls. */
export function withWorkBuddyHostAuth(
  ctx: Context,
  handler: (req: IncomingMessage, res: ServerResponse) => Promise<void>,
): (req: IncomingMessage, res: ServerResponse) => Promise<void> {
  return async (req, res) => {
    // Never cache account state or the control key, including authenticated
    // responses. Missing Connection must never become a loopback-only bypass.
    res.setHeader('Cache-Control', 'no-store')
    const rejection = refusalFor(req, ctx)
    if (rejection !== undefined) {
      const payload = JSON.stringify({ error: rejection === 401 ? 'unauthorized' : 'forbidden' })
      res.writeHead(rejection, { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(payload) })
      res.end(payload)
      return
    }
    await handler(req, res)
  }
}

/** Runtime connection slice covering both DSH 0.2.x (`requestRejection`) and 0.3.0+ (`isTrustedRequest` + `authentication.authenticate` / `admit`). */
interface HostConnectionGate {
  requestRejection?: unknown
  isTrustedRequest?: unknown
  admit?: (req: IncomingMessage) => unknown
}

interface HostAuthenticationGate {
  authenticate?: (req: IncomingMessage) => unknown
}

/** Only synchronous Host approval followed by an owner admission may proceed. */
function refusalFor(req: IncomingMessage, ctx: Context): 401 | 403 | undefined {
  try {
    const connection = ctx.get('connection') as HostConnectionGate | undefined
    if (connection == null) return 401
    let useDsh03Auth = false
    if (connection.requestRejection !== undefined) {
      if (typeof connection.requestRejection !== 'function' || typeof connection.admit !== 'function') return 401
      const rejection: unknown = connection.requestRejection(req)
      if (rejection !== undefined) {
        // A broken asynchronous implementation must fail closed without leaving
        // a rejected promise unhandled. The Host contract is synchronous.
        void Promise.resolve(rejection).catch(() => {})
        return rejection === 401 ? 401 : 403
      }
    } else if (typeof connection.isTrustedRequest === 'function') {
      if (typeof connection.admit !== 'function') return 401
      const trusted: unknown = connection.isTrustedRequest(req)
      if (trusted !== true) {
        void Promise.resolve(trusted).catch(() => {})
        return 403
      }
      useDsh03Auth = true
    } else {
      return 401
    }
    // On DSH 0.3.0+ (Cordis 4.2/4.3), calling `connection.admit(req)` through an
    // injected `connection` proxy throws `cannot get property "connection.authentication" without inject`
    // (or `connection:authentication` on Cordis 4.3+) unless that associated service
    // was injected too. Try `connection.admit(req)` first (preserving 0.2.x hosts,
    // disposed checks, and spies), and fall back to reflective
    // `ctx.get('connection:authentication') ?? ctx.get('connection.authentication')`
    // only on that exact Cordis proxy error after `isTrustedRequest(req)` passed.
    let admission: unknown
    try {
      admission = connection.admit!(req)
    } catch (error) {
      if (
        useDsh03Auth
        && error instanceof Error
        && (error.message.includes('connection:authentication') || error.message.includes('connection.authentication'))
        && error.message.includes('without inject')
      ) {
        const getService = ctx.get as (service: string) => unknown
        let authService: HostAuthenticationGate | undefined
        try {
          authService = getService('connection:authentication') as HostAuthenticationGate | undefined
        } catch {}
        if (authService === undefined) {
          authService = getService('connection.authentication') as HostAuthenticationGate | undefined
        }
        if (typeof authService?.authenticate !== 'function') return 401
        admission = authService.authenticate(req)
      } else {
        throw error
      }
    }
    void Promise.resolve(admission).catch(() => {})
    if (admission == null || typeof admission !== 'object' || 'then' in admission) return 403
    if ('rejection' in admission) return (admission as { rejection?: unknown }).rejection === 401 ? 401 : 403
    return (admission as { peer?: { principal?: { kind?: unknown } } }).peer?.principal?.kind === 'owner' ? undefined : 403
  } catch {
    return 403
  }
}
