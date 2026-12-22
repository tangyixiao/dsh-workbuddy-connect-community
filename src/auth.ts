/**
 * WorkBuddy credential resolution. The primary source is the WorkBuddy
 * desktop app's own auth file, read-only; a plugin-owned copy under
 * `$DSH_HOME` holds token refreshes so the desktop file is never written.
 * The effective credential is whichever of the two expires later, so a
 * refresh by either side wins.
 *
 * @module dsh-workbuddy-connect/auth
 */

import { existsSync } from 'node:fs'
import { readFile, rm } from 'node:fs/promises'
import { homedir } from 'node:os'
import { basename, dirname, join } from 'node:path'
import { withFileLock, writeFileAtomic } from '@deepseek-ai/dsh-atomic-write'
import { resolveDshHome } from '@deepseek-ai/dsh-home-paths'
import { regionOf } from './upstream.ts'
import { isWsl } from './wsl.ts'
import {
  WorkBuddyAtRestKeyProvider,
  WorkBuddyElectronPathError,
  classifyDesktopAuthDocument,
  keyIdsOf,
  openAuthField,
  reasonCodeOf,
  unwrapDesktopAuthDocument,
} from './desktop-credential-protection.ts'
import type { DesktopAuthClassification, DesktopAuthFormat } from './desktop-credential-protection.ts'
import type { WorkBuddySignedOutReasonCode } from './status-paths.ts'
import { CN_VARIANT, electronProfileFor, type WorkBuddyVariant } from './variants.ts'
import type { WorkBuddyRefreshOutcome } from './upstream.ts'
import { WorkBuddyAccountError, WorkBuddyAccountStore, workbuddySavedAccountId, type AccountSelection, type AccountSnapshot, type ManualAccountStatus, type SavedAccountSummary, type SavedAccountCapture } from './account-store.ts'

/** Normalized WorkBuddy credential, timestamps in epoch milliseconds. */
export interface WorkBuddyCredential {
  accessToken: string
  refreshToken: string
  expiresAtMs: number
  refreshExpiresAtMs?: number
  domain: string
  uid: string
  enterpriseId?: string
  nickname?: string
  /** Which storage the credential was read from; refreshes are always `dsh`. */
  source: 'desktop' | 'dsh'
}

/** Read-only sign-in summary for status and doctor output. */
export interface WorkBuddyAuthStatus {
  state: 'signed-in' | 'signed-out'
  expiresAtMs?: number
  refreshExpiresAtMs?: number
  nickname?: string
  domain?: string
  source?: 'desktop' | 'dsh'
  /**
   * Why no credential is usable, when the reason is diagnosable rather than
   * "nobody is signed in" — a region mismatch being the case that matters.
   * Present only on `signed-out`, and never a substitute for fixing the file.
   */
  reason?: string
  /**
   * Machine-readable companion to {@link reason}, for callers that must branch
   * on the cause. Never derived by matching `reason` text.
   */
  reasonCode?: WorkBuddySignedOutReasonCode
}

/** Constructor options; only {@link refresh} is required. */
export interface WorkBuddyStoreOptions {
  variant?: WorkBuddyVariant
  /** Explicit desktop auth-file path, overriding env and platform defaults. */
  desktopPath?: string
  /** Explicit plugin-owned copy path, defaulting under `$DSH_HOME`. */
  ownPath?: string
  /** Performs the upstream token refresh. */
  refresh: (credential: WorkBuddyCredential) => Promise<WorkBuddyRefreshOutcome>
  /** Refresh this long before actual expiry; default five minutes. */
  refreshMarginMs?: number
  /**
   * Resolver for WorkBuddy 5.6's at-rest protector key, needed when the
   * desktop file stores encrypted token fields. Defaults to the real
   * provider, which spawns the WorkBuddy Electron binary; tests stand in a
   * stub. Structural so a store never depends on how the key is reached.
   */
  keyProvider?: Pick<WorkBuddyAtRestKeyProvider, 'protectorKeyFor' | 'helperPath'>
}

/** Basename of the plugin-owned credential copy inside the Harness home. */
export const WORKBUDDY_AUTH_FILENAME = '.workbuddy-auth.json'

/** Env variable that overrides the desktop auth-file location. */
export const WORKBUDDY_AUTH_FILE_ENV = 'WORKBUDDY_AUTH_FILE'

/** Current on-disk format of the plugin-owned copy; readers reject others. */
const OWN_FORMAT_VERSION = 1

interface OwnDocument {
  version: typeof OWN_FORMAT_VERSION
  credential: WorkBuddyCredential
}

/** Plugin-owned copy path inside the Harness home. */
export function workbuddyOwnAuthPath(): string {
  return join(resolveDshHome(), WORKBUDDY_AUTH_FILENAME)
}

const DESKTOP_AUTH_RELATIVE_PATH = ['CodeBuddyExtension', 'Data', 'Public', 'auth', 'workbuddy-desktop.info'] as const

/** Convert a Windows drive path to WSL's conventional `/mnt/<drive>` form. */
function windowsPathForWsl(value: string | undefined): string | undefined {
  const path = value?.trim()
  if (!path) return undefined
  if (path.startsWith('/')) return path
  const drivePath = /^([a-z]):[\\/](.*)$/iu.exec(path)
  if (drivePath === null) return undefined
  return join('/mnt', drivePath[1]!.toLowerCase(), ...drivePath[2]!.split(/[\\/]+/u))
}

/**
 * WorkBuddy auth locations, split by storage generation.
 *
 * WorkBuddy 5.13 moved the login file from `CodeBuddyExtension/Data/Public/auth`
 * into its shared config directory (`~/.workbuddy/auth`) and copies the old
 * file there on first start. The legacy copy stays on disk after that
 * migration, so the two groups must stay distinguishable: the migrated slot
 * is authoritative once it has state (see {@link hasDesktopAuthState}).
 */
interface DesktopAuthLayout {
  /** All platform-default candidates in probe order. */
  ordered: string[]
  /** The WorkBuddy 5.13+ migrated locations among {@link ordered}. */
  shared: string[]
}

/** Windows-side WorkBuddy auth paths as seen from a WSL process. */
function wslDesktopAuthLayout(home: string): DesktopAuthLayout {
  const profile = windowsPathForWsl(process.env['USERPROFILE'])
    ?? join('/mnt/c/Users', basename(home))
  const localAppData = windowsPathForWsl(process.env['LOCALAPPDATA'])
    ?? join(profile, 'AppData', 'Local')
  const roamingAppData = windowsPathForWsl(process.env['APPDATA'])
    ?? join(profile, 'AppData', 'Roaming')
  const shared = join(profile, '.workbuddy', 'auth', 'workbuddy-desktop.info')
  return {
    ordered: [
      shared,
      join(localAppData, ...DESKTOP_AUTH_RELATIVE_PATH),
      join(roamingAppData, ...DESKTOP_AUTH_RELATIVE_PATH),
    ],
    shared: [shared],
  }
}

/** Platform-default WorkBuddy auth locations, split by storage generation. */
function desktopAuthLayout(): DesktopAuthLayout {
  const home = homedir()
  const shared = join(home, '.workbuddy', 'auth', 'workbuddy-desktop.info')
  if (process.platform === 'darwin') {
    return {
      ordered: [shared, join(home, 'Library', 'Application Support', 'CodeBuddyExtension', 'Data', 'Public', 'auth', 'workbuddy-desktop.info')],
      shared: [shared],
    }
  }
  if (process.platform === 'win32') {
    return {
      ordered: [
        shared,
        join(home, 'AppData', 'Local', 'CodeBuddyExtension', 'Data', 'Public', 'auth', 'workbuddy-desktop.info'),
        join(home, 'AppData', 'Roaming', 'CodeBuddyExtension', 'Data', 'Public', 'auth', 'workbuddy-desktop.info'),
      ],
      shared: [shared],
    }
  }
  if (process.platform === 'linux') {
    // An XDG override is adopted only as a non-empty absolute path; an
    // invalid value falls back to the platform default rather than joining a
    // relative path onto it.
    const configHome = xdgBase('XDG_CONFIG_HOME', join(home, '.config'))
    const dataHome = xdgBase('XDG_DATA_HOME', join(home, '.local', 'share'))
    // Config home first, keeping the probe order existing installs hit.
    const legacy = [
      join(configHome, ...DESKTOP_AUTH_RELATIVE_PATH),
      join(dataHome, ...DESKTOP_AUTH_RELATIVE_PATH),
    ]
    if (!isWsl()) return { ordered: [shared, ...legacy], shared: [shared] }
    const windows = wslDesktopAuthLayout(home)
    return {
      ordered: [...windows.ordered, shared, ...legacy],
      shared: [...windows.shared, shared],
    }
  }
  return { ordered: [], shared: [] }
}

/**
 * Platform-default candidates for the WorkBuddy desktop app's auth file, in
 * probe order. Each platform probes its WorkBuddy 5.13+ shared location first
 * (it is authoritative once the app has migrated there) and then the legacy
 * locations this module has always probed: Windows builds used
 * `%LOCALAPPDATA%` (Local) and older ones `%APPDATA%` (Roaming); Linux
 * probes both XDG bases — most distributions write under the config home,
 * but UOS/deepin builds write under the data home (issue #43), and probing
 * only one silently reads a signed-in app as signed out. WSL probes the
 * mounted Windows profile before the native Linux locations.
 */
export function defaultDesktopAuthCandidates(): string[] {
  return dedupeCandidates(desktopAuthLayout().ordered)
}

/**
 * Whether a migrated shared auth slot holds state. Mirrors the desktop app's
 * own `hasAuthFileState` plus migration-marker check: the slot is settled
 * when its auth file exists, when the app recorded a sign-out there
 * (`.logged-out`), or when it recorded that legacy data was migrated
 * (`.migrated`). The legacy file left behind by a copy migration is not
 * state for the new slot.
 */
function hasDesktopAuthState(path: string): boolean {
  return existsSync(path) || existsSync(`${path}.logged-out`) || existsSync(`${path}.migrated`)
}

/** The XDG base directory for one env variable, or its platform default. */
function xdgBase(envName: string, fallback: string): string {
  const value = process.env[envName]?.trim()
  if (value !== undefined && value !== '' && value.startsWith('/')) return value
  return fallback
}

/** Drop duplicate candidates while keeping probe order. */
function dedupeCandidates(candidates: readonly string[]): string[] {
  return [...new Set(candidates)]
}

/**
 * The platform-default auth layout for one variant. Both products use the
 * same directories and differ only in the file's basename, so the layout is
 * reused verbatim and just the filename is swapped.
 */
function desktopAuthLayoutFor(variant: WorkBuddyVariant | undefined): DesktopAuthLayout {
  const layout = desktopAuthLayout()
  if (variant === undefined) return layout
  const rename = (paths: string[]): string[] => paths.map(path => join(dirname(path), variant.desktopFilename))
  return { ordered: rename(layout.ordered), shared: rename(layout.shared) }
}

/** The platform-default candidates for one variant, in probe order. */
export function desktopAuthCandidatesFor(variant: WorkBuddyVariant): string[] {
  return dedupeCandidates(desktopAuthLayoutFor(variant).ordered)
}

/** First platform-default candidate; see {@link defaultDesktopAuthCandidates}. */
export function defaultDesktopAuthPath(variant?: WorkBuddyVariant): string | undefined {
  const candidates = variant === undefined ? defaultDesktopAuthCandidates() : desktopAuthCandidatesFor(variant)
  return candidates[0]
}

/** Normalize an expiry that may arrive in seconds or milliseconds. */
function expiryToMs(value: number): number {
  if (value <= 0) return 0
  return value > 1e12 ? value : value * 1000
}

function optionalString(value: unknown): string | undefined {
  return typeof value === 'string' && value !== '' ? value : undefined
}

/**
 * Parse a WorkBuddy auth document in either on-disk shape: the plugin OAuth
 * nested form `{"auth":{...},"account":{...}}` and the flat panel form.
 * Returns undefined when the document carries no access token.
 */
export function parseWorkBuddyAuth(text: string): WorkBuddyCredential | undefined {
  let parsed: unknown
  try {
    parsed = JSON.parse(text)
  } catch {
    return undefined
  }
  if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) return undefined
  const document = parsed as Record<string, unknown>
  let auth: Record<string, unknown>
  let identity: Record<string, unknown>
  if (typeof document['auth'] === 'object' && document['auth'] !== null) {
    auth = document['auth'] as Record<string, unknown>
    identity = typeof document['account'] === 'object' && document['account'] !== null
      ? document['account'] as Record<string, unknown>
      : {}
  } else {
    auth = document
    identity = document
  }
  const accessToken = typeof auth['accessToken'] === 'string' ? auth['accessToken'] : ''
  if (accessToken === '') return undefined
  const expiresAtMs = typeof auth['expiresAt'] === 'number' ? expiryToMs(auth['expiresAt']) : 0
  const refreshExpiresAtMs = typeof auth['refreshExpiresAt'] === 'number' ? expiryToMs(auth['refreshExpiresAt']) : undefined
  const enterpriseId = optionalString(identity['enterpriseId'])
  const nickname = optionalString(identity['nickname'])
  const credential: WorkBuddyCredential = {
    accessToken,
    refreshToken: typeof auth['refreshToken'] === 'string' ? auth['refreshToken'] : '',
    expiresAtMs,
    ...refreshExpiresAtMs === undefined ? {} : { refreshExpiresAtMs },
    domain: optionalString(auth['domain']) ?? '',
    uid: optionalString(identity['uid']) ?? '',
    ...enterpriseId === undefined ? {} : { enterpriseId },
    ...nickname === undefined ? {} : { nickname },
    source: 'desktop',
  }
  return credential
}

/** Serialize the plugin-owned copy. */
function ownDocument(credential: WorkBuddyCredential): OwnDocument {
  return { version: OWN_FORMAT_VERSION, credential }
}

/** Parse the plugin-owned copy; other versions and shapes are rejected. */
function parseOwnDocument(text: string): WorkBuddyCredential | undefined {
  let parsed: unknown
  try {
    parsed = JSON.parse(text)
  } catch {
    return undefined
  }
  if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) return undefined
  const document = parsed as Record<string, unknown>
  if (document['version'] !== OWN_FORMAT_VERSION) return undefined
  if (typeof document['credential'] !== 'object' || document['credential'] === null) return undefined
  // The owned copy stores the normalized credential itself (camelCase
  // `expiresAtMs`, identity fields at the top level), not the desktop
  // document shape. Round-tripping through parseWorkBuddyAuth reads
  // `expiresAt` and an `account` object, finds neither, zeroes the expiry,
  // and drops uid/enterprise/nickname — so a surviving copy refreshed on
  // every request and lost its identity headers.
  const stored = document['credential'] as Record<string, unknown>
  const accessToken = typeof stored['accessToken'] === 'string' ? stored['accessToken'] : ''
  if (accessToken === '') return undefined
  const refreshExpiresAtMs = typeof stored['refreshExpiresAtMs'] === 'number' ? stored['refreshExpiresAtMs'] : undefined
  const enterpriseId = optionalString(stored['enterpriseId'])
  const nickname = optionalString(stored['nickname'])
  return {
    accessToken,
    refreshToken: typeof stored['refreshToken'] === 'string' ? stored['refreshToken'] : '',
    expiresAtMs: typeof stored['expiresAtMs'] === 'number' ? stored['expiresAtMs'] : 0,
    ...refreshExpiresAtMs === undefined ? {} : { refreshExpiresAtMs },
    domain: optionalString(stored['domain']) ?? '',
    uid: optionalString(stored['uid']) ?? '',
    ...enterpriseId === undefined ? {} : { enterpriseId },
    ...nickname === undefined ? {} : { nickname },
    source: 'dsh',
  }
}

/** Whether a filesystem error reports an absent path. */
function isENOENT(error: unknown): boolean {
  return (error as NodeJS.ErrnoException | null)?.code === 'ENOENT'
}

/**
 * Read-only credential store with demand-driven refresh.
 *
 * Refresh policy: refresh only when the access token is inside the margin
 * (or already expired), keep the refreshed credential in the plugin-owned
 * copy, and never write the desktop app's file. A failed refresh still
 * returns a not-yet-expired token so an unreachable refresh endpoint does
 * not take down a working session.
 */
export class WorkBuddyCredentialStore {
  private readonly variant: WorkBuddyVariant | undefined
  private readonly refresh: WorkBuddyStoreOptions['refresh']
  private readonly refreshMarginMs: number
  private readonly ownPath: string
  private readonly keyProvider: NonNullable<WorkBuddyStoreOptions['keyProvider']>
  private desktopPathOverride: string | undefined
  private readonly accounts: WorkBuddyAccountStore
  private readonly inflight = new Map<string, Promise<WorkBuddyCredential>>()

  constructor(options: WorkBuddyStoreOptions) {
    this.variant = options.variant
    this.refresh = options.refresh
    this.refreshMarginMs = options.refreshMarginMs ?? 5 * 60 * 1000
    this.ownPath = options.ownPath ?? (options.variant ? join(resolveDshHome(), options.variant.ownFilename) : workbuddyOwnAuthPath())
    this.accounts = new WorkBuddyAccountStore(`${this.ownPath}.accounts.json`, options.variant?.region ?? 'cn')
    // Legacy stores without a variant stay on the CN product the store's other
    // defaults already assume (own-copy filename, auth env var); a variant
    // without an electron profile falls back by id, keeping externally
    // assembled descriptors source-compatible.
    this.keyProvider = options.keyProvider
      ?? new WorkBuddyAtRestKeyProvider({ product: electronProfileFor(options.variant) })
    this.desktopPathOverride = options.desktopPath
  }

  /**
   * Configuration precedence for the desktop file: the plugin's configured
   * path, then the environment variable, then the platform defaults. An
   * explicit path is used verbatim; the defaults are a probe order.
   */
  private resolveDesktopCandidates(): string[] {
    const fromEnv = process.env[this.variant?.env ?? WORKBUDDY_AUTH_FILE_ENV]
    const explicit = this.desktopPathOverride
      ?? (fromEnv !== undefined && fromEnv.trim() !== '' ? fromEnv : undefined)
    if (explicit !== undefined) return [explicit]
    // WorkBuddy 5.13 copies the login file into `~/.workbuddy/auth` and leaves
    // the legacy copy on disk. Once the migrated slot has state it is the only
    // file the app reads: probe only that slot so a sign-out in the current
    // app cannot fall back to the old token the app already discarded.
    const { ordered, shared } = desktopAuthLayoutFor(this.variant)
    return shared.some(hasDesktopAuthState) ? shared : ordered.filter(path => !shared.includes(path))
  }

  private resolveDesktopPath(): string | undefined {
    return this.resolveDesktopCandidates()[0]
  }

  /**
   * Repoint the desktop file; a settings change applies on the next read.
   */
  setDesktopPath(path: string | undefined): void {
    this.desktopPathOverride = path
  }

  /** The resolved desktop auth-file path, for diagnostics. */
  desktopAuthPath(): string | undefined {
    return this.resolveDesktopPath()
  }

  /** The plugin-owned copy path, for diagnostics. */
  ownAuthPath(): string {
    return this.ownPath
  }

  /** Read the freshest stored credential without refreshing anything. */
  async current(): Promise<WorkBuddyCredential | undefined> {
    return (await this.currentSnapshot()).credential
  }

  /** Selection is re-read on every call so a CLI and running host share state. */
  private async currentSnapshot(): Promise<AccountSnapshot & { credential?: WorkBuddyCredential }> {
    for (let attempt = 0; attempt < 3; attempt += 1) {
      const selection = await this.accounts.selection()
      if (selection.selectedId !== null) return selection
      const credential = await this.currentDesktop()
      const after = await this.accounts.selection()
      if (after.revision === selection.revision && after.selectedId === selection.selectedId) {
        return { ...selection, ...credential === undefined ? {} : { credential } }
      }
    }
    throw new WorkBuddyAccountError('account-selection-changed')
  }

  async listAccounts(): Promise<ManualAccountStatus> { return await this.accounts.list() }

  /** Opaque account key for owner settings; never an access token or raw uid. */
  accountId(credential: WorkBuddyCredential): string { return workbuddySavedAccountId(this.variant?.region ?? 'cn', credential) }

  /** Internal request snapshot only. Do not serialize credentials or fingerprint fields. */
  async accountSnapshot(): Promise<AccountSnapshot & { credential?: WorkBuddyCredential }> { return await this.currentSnapshot() }

  async currentSavedAccount(id: string, captured: AccountSnapshot): Promise<WorkBuddyCredential> {
    return (await this.accounts.saved(id, captured)).credential
  }

  /** Refresh exactly one configured saved member without changing global selection. */
  async resolveSavedAccount(id: string, captured: AccountSnapshot): Promise<WorkBuddyCredential> {
    const saved = await this.accounts.saved(id, captured)
    if (!this.needsRefresh(saved.credential)) return saved.credential
    const key = JSON.stringify(['saved', id, saved.revision, saved.controlRevision, saved.credentialRevision])
    let pending = this.inflight.get(key)
    if (pending === undefined) {
      pending = this.refreshSaved(saved).finally(() => { this.inflight.delete(key) })
      this.inflight.set(key, pending)
    }
    return await pending
  }

  /** Save the effective account without selecting it or performing a refresh. */
  async saveCurrentAccount(expectedRevision?: string): Promise<SavedAccountSummary> {
    const captured = await this.currentSnapshot()
    const credential = captured.credential
    if (credential === undefined) throw new WorkBuddyAccountError('account-identity-missing')
    return await this.accounts.save(credential, captured, expectedRevision)
  }

  async selectAccount(id: string, expectedRevision?: string): Promise<void> { await this.accounts.select(id, expectedRevision) }
  async followDesktop(expectedRevision?: string): Promise<void> { await this.accounts.select(null, expectedRevision) }
  async renameAccount(id: string, label: string, expectedRevision?: string): Promise<void> { await this.accounts.rename(id, label, expectedRevision) }
  async removeAccount(id: string, expectedRevision?: string): Promise<void> { await this.accounts.remove(id, expectedRevision) }

  private async currentDesktop(): Promise<WorkBuddyCredential | undefined> {
    const [desktop, own] = await Promise.all([this.readDesktop(), this.readOwn()])
    // A credential belonging to the other product is refused rather than used:
    // the two apps share one auth directory and differ only by filename, so a
    // misconfigured `authFile` / env var is a realistic mistake, and sending one
    // region's token to the other's endpoint would leak it across products.
    // Naming the file and the expected region is what makes it fixable.
    if (this.variant !== undefined) {
      for (const [label, credential] of [['desktop file', desktop], ['plugin copy', own]] as const) {
        if (credential === undefined) continue
        const region = regionOf(credential.domain)
        if (region !== this.variant.region) {
          throw new WorkBuddyElectronPathError(
            'credential-region-mismatch',
            `${this.variant.displayName} received a ${region === 'cn' ? 'WorkBuddy (CN)' : 'WorkBuddy AI'} credential`
            + ` in its ${label} (domain ${JSON.stringify(credential.domain)});`
            + ` point ${this.variant.env} at the ${this.variant.appName} sign-in, or remove the mismatched file`,
          )
        }
      }
    }
    if (desktop === undefined) return own
    if (own === undefined) return desktop
    // Identity beats expiry. The plugin's own copy is written by its own
    // refreshes, so after the user switches accounts in the desktop app the copy
    // still belongs to the *previous* account — and may well expire later,
    // because the plugin refreshed it. Preferring it by expiry would send the old
    // account's uid in `X-User-Id` and answer as the wrong user. The desktop
    // file is the authority on who is signed in now; a differing identity means
    // the copy is stale regardless of its timestamp.
    if (desktop.uid !== own.uid || desktop.enterpriseId !== own.enterpriseId) return desktop
    return own.expiresAtMs > desktop.expiresAtMs ? own : desktop
  }

  /**
   * The credential to send upstream: {@link current}, refreshed on demand.
   * Single-flight, so parallel requests share one refresh.
   */
  async resolve(): Promise<WorkBuddyCredential> {
    const selection = await this.currentSnapshot()
    const credential = selection.credential
    if (credential === undefined) {
      const candidates = this.resolveDesktopCandidates()
      const desktop = candidates.length > 0 ? candidates.join(' or ') : '(no desktop path on this platform)'
      const app = this.variant?.appName ?? 'WorkBuddy'
      throw new Error(
        `workbuddy: no signed-in ${app} account found; sign in once in the ${app} desktop app`
        + ` (expected ${desktop} or ${this.variant?.env ?? WORKBUDDY_AUTH_FILE_ENV}), or refresh an existing session`,
      )
    }
    if (!this.needsRefresh(credential)) return credential
    // A selected saved account and an explicit member read must share the
    // same credential-revision single-flight and refresh-token CAS.
    if (selection.selectedId !== null) return await this.resolveSavedAccount(selection.selectedId, selection)
    const key = JSON.stringify([selection.revision, selection.selectedId, credential.uid, credential.enterpriseId, credential.domain])
    let pending = this.inflight.get(key)
    if (pending === undefined) {
      pending = this.refreshNow(credential, selection).finally(() => { this.inflight.delete(key) })
      this.inflight.set(key, pending)
    }
    return await pending
  }

  /** Read-only sign-in summary; never refreshes and never throws. */
  async status(): Promise<WorkBuddyAuthStatus> {
    try {
      const credential = await this.current()
      if (credential === undefined) return { state: 'signed-out', reasonCode: 'no-credential' }
      return {
        state: 'signed-in',
        expiresAtMs: credential.expiresAtMs,
        ...credential.refreshExpiresAtMs === undefined ? {} : { refreshExpiresAtMs: credential.refreshExpiresAtMs },
        ...credential.nickname === undefined ? {} : { nickname: credential.nickname },
        ...credential.domain === '' ? {} : { domain: credential.domain },
        source: credential.source,
      }
    } catch (error: unknown) {
      // A region mismatch (or an unreadable file, or an unusable key helper) is
      // a *diagnosable* signed-out state, not a silent one: the user needs the
      // path to the file that is wrong, and which provider it actually belongs
      // to. Reported as a status rather than thrown, because `status()` is
      // documented never to throw and the card renders `reason` verbatim.
      //
      // The code travels beside the prose so the card can branch on the cause
      // without ever matching the message text.
      return {
        state: 'signed-out',
        reason: error instanceof Error ? error.message : String(error),
        ...reasonCodeOf(error) === undefined
          ? {}
          : { reasonCode: reasonCodeOf(error) as WorkBuddySignedOutReasonCode },
      }
    }
  }

  /** Remove the plugin-owned copy; the desktop file is untouched. */
  async logout(): Promise<void> {
    await rm(this.ownPath, { force: true })
    await rm(`${this.ownPath}.lock`, { force: true })
  }

  private needsRefresh(credential: WorkBuddyCredential): boolean {
    if (credential.expiresAtMs <= 0) return true
    return Date.now() + this.refreshMarginMs >= credential.expiresAtMs
  }

  private async refreshSaved(captured: SavedAccountCapture): Promise<WorkBuddyCredential> {
    const credential = captured.credential
    if (credential.refreshToken === '') {
      if (credential.expiresAtMs > Date.now() + 30_000) return credential
      throw new Error('workbuddy: saved credential expired')
    }
    try {
      const outcome = await this.refresh(credential)
      const refreshed: WorkBuddyCredential = {
        ...credential,
        accessToken: outcome.accessToken,
        ...outcome.refreshToken === undefined ? {} : { refreshToken: outcome.refreshToken },
        expiresAtMs: outcome.expiresInSec === undefined ? credential.expiresAtMs : Date.now() + outcome.expiresInSec * 1000,
        ...outcome.domain === undefined || outcome.domain === '' ? {} : { domain: outcome.domain },
        source: 'dsh',
      }
      if (this.variant !== undefined && regionOf(refreshed.domain) !== this.variant.region) throw new WorkBuddyAccountError('account-region-mismatch')
      await this.accounts.commitSavedRefresh(captured, refreshed)
      return refreshed
    } catch (error) {
      if (error instanceof WorkBuddyAccountError && error.code !== 'account-storage-unavailable') throw error
      // Even fallback may only use the unchanged captured member and selection.
      const current = await this.accounts.saved(captured.id, captured)
      if (current.credentialRevision !== captured.credentialRevision) throw new WorkBuddyAccountError('account-selection-changed')
      if (credential.expiresAtMs > Date.now() + 30_000) return credential
      throw error instanceof WorkBuddyAccountError ? error : new Error('workbuddy: saved credential refresh failed')
    }
  }

  private async refreshNow(credential: WorkBuddyCredential, selection: AccountSelection): Promise<WorkBuddyCredential> {
    if (credential.refreshToken === '') {
      if (credential.expiresAtMs > Date.now() + 30_000) return credential
      throw new Error('workbuddy: access token expired and no refresh token is stored; sign in again in the WorkBuddy desktop app')
    }
    try {
      const outcome = await this.refresh(credential)
      const refreshed: WorkBuddyCredential = {
        ...credential,
        accessToken: outcome.accessToken,
        ...outcome.refreshToken === undefined ? {} : { refreshToken: outcome.refreshToken },
        expiresAtMs: outcome.expiresInSec !== undefined
          ? Date.now() + outcome.expiresInSec * 1000
          : credential.expiresAtMs,
        ...outcome.domain === undefined || outcome.domain === '' ? {} : { domain: outcome.domain },
        source: 'dsh',
      }
      if (this.variant !== undefined && regionOf(refreshed.domain) !== this.variant.region) {
        throw new WorkBuddyAccountError('account-region-mismatch')
      }
      await this.accounts.commitRefresh(selection, refreshed, async () => { await this.saveOwn(refreshed) })
      return refreshed
    } catch (error: unknown) {
      if (error instanceof WorkBuddyAccountError && error.code !== 'account-storage-unavailable') throw error
      const currentSelection = await this.accounts.selection()
      if (selection.revision !== currentSelection.revision || selection.selectedId !== currentSelection.selectedId) {
        throw new WorkBuddyAccountError('account-selection-changed')
      }
      if (credential.expiresAtMs > Date.now() + 30_000) return credential
      if (error instanceof WorkBuddyAccountError) throw error
      throw new Error(
        `workbuddy: token refresh failed and the access token is expired (${String(error)});`
        + ' open the WorkBuddy desktop app once to sign in again',
      )
    }
  }

  private async saveOwn(credential: WorkBuddyCredential): Promise<void> {
    await withFileLock(this.ownPath, async () => {
      await writeFileAtomic(this.ownPath, `${JSON.stringify(ownDocument(credential), null, 2)}\n`, {
        mode: 0o600,
        dirMode: 0o700,
      })
    })
  }

  /**
   * Read the first desktop candidate that exists. Only an absent file
   * (ENOENT) falls through to the next candidate; a file that is present
   * but unparsable is authoritative for its slot, so a stale older-version
   * file never silently wins over a broken newer one.
   *
   * Since WorkBuddy 5.6 the token fields may arrive in at-rest envelopes, so
   * the text is classified before the regular parser sees it. An encrypted
   * document must be *opened*, never skipped; an unrecognized one must fail
   * loudly. The desktop file, as long as it exists, is the identity
   * authority — a document this plugin cannot read must surface as a
   * diagnosis rather than be papered over by the plugin-owned copy, which
   * belongs to whatever account was signed in when it was last refreshed.
   * Only an absent (or empty) file lets the probe continue.
   */
  private async readDesktop(): Promise<WorkBuddyCredential | undefined> {
    for (const desktopPath of this.resolveDesktopCandidates()) {
      let text: string
      try {
        text = await readFile(desktopPath, 'utf8')
      } catch (error: unknown) {
        if (!isENOENT(error)) throw error
        continue
      }
      const classification = classifyDesktopAuthDocument(text)
      if (classification.format === 'plaintext') return parseWorkBuddyAuth(text)
      if (classification.format === 'absent') continue
      if (classification.format === 'unrecognized') {
        throw new Error(
          `the desktop auth file at ${desktopPath} exists but is unreadable`
          + ' (neither a plaintext credential nor a decodable WorkBuddy 5.6 envelope);'
          + ' fix or remove the file — it outranks the plugin-owned credential copy',
        )
      }
      return await this.openEncryptedDesktop(classification)
    }
    return undefined
  }

  /** Open a 5.6 encrypted desktop document into the regular credential shape. */
  private async openEncryptedDesktop(
    classification: Extract<DesktopAuthClassification, { format: 'encrypted' }>,
  ): Promise<WorkBuddyCredential | undefined> {
    const wrapped = classification.wrapped
    const key = await this.keyProvider.protectorKeyFor(keyIdsOf(wrapped.fields))
    const text = unwrapDesktopAuthDocument(classification, field => {
      const plaintext = openAuthField(key, field.envelope)
      if (plaintext === undefined) {
        throw new WorkBuddyElectronPathError(
          'encrypted-credential-unreadable',
          `the encrypted desktop credential's ${field.field} could not be decrypted`
          + ` (envelope key id ${field.envelope.keyId});`
          + ' the WorkBuddy app may hold a different at-rest key — open it once to reseal the sign-in',
        )
      }
      return plaintext
    })
    return parseWorkBuddyAuth(text)
  }

  /**
   * Classify the first desktop candidate that exists and carries content;
   * `absent` when none does. An empty first file is skipped so it cannot mask
   * a real document on the next candidate. Diagnostics only — it never spawns
   * the key helper and never decrypts, so doctor can describe the file
   * without attempting the unlock.
   */
  async desktopAuthFormat(): Promise<DesktopAuthFormat> {
    for (const desktopPath of this.resolveDesktopCandidates()) {
      let text: string
      try {
        text = await readFile(desktopPath, 'utf8')
      } catch (error: unknown) {
        if (!isENOENT(error)) throw error
        continue
      }
      const format = classifyDesktopAuthDocument(text).format
      if (format !== 'absent') return format
    }
    return 'absent'
  }

  private async readOwn(): Promise<WorkBuddyCredential | undefined> {
    try {
      return parseOwnDocument(await readFile(this.ownPath, 'utf8'))
    } catch (error: unknown) {
      if (isENOENT(error)) return undefined
      return undefined
    }
  }

  /**
   * The first desktop candidate the probe would actually read from; `undefined`
   * when none qualifies. Semantics deliberately match the probe: empty files
   * are skipped (the probe classifies them as absent and moves on), so on an
   * XDG layout where the config-home file is empty but the data-home file
   * holds the credential, diagnostics name the *data-home* file — the one
   * authentication really uses. Like the probe it never parses or decrypts.
   */
  async resolvedDesktopAuthPath(): Promise<string | undefined> {
    for (const desktopPath of this.resolveDesktopCandidates()) {
      let text: string
      try {
        text = await readFile(desktopPath, 'utf8')
      } catch (error: unknown) {
        if (!isENOENT(error)) throw error
        continue
      }
      if (text.trim() === '') continue
      return desktopPath
    }
    return undefined
  }

  /** Whether any desktop-file candidate exists as a regular file; diagnostics only. */
  async desktopFilePresent(): Promise<boolean> {
    return await this.resolvedDesktopAuthPath() !== undefined
  }
}
