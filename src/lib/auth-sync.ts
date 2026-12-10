import { AUTH_SYNC_CHANNEL_NAME } from '../constants/auth.constant.ts'
import { toNonEmptyText } from './string.ts'

export const AuthSyncEventType = {
  SESSION_ESTABLISHED: 'session_established',
  TOKEN_REFRESHED: 'token_refreshed',
  SESSION_CLEARED: 'session_cleared',
} as const

export type AuthSyncEventType = (typeof AuthSyncEventType)[keyof typeof AuthSyncEventType]

export type AuthSyncEvent =
  | {
      type: typeof AuthSyncEventType.SESSION_ESTABLISHED
      accessToken: string
    }
  | {
      type: typeof AuthSyncEventType.TOKEN_REFRESHED
      accessToken: string
    }
  | {
      type: typeof AuthSyncEventType.SESSION_CLEARED
    }

let sharedBroadcastChannel: BroadcastChannel | null = null

function getBroadcastChannel(): BroadcastChannel | null {
  if (typeof BroadcastChannel !== 'function') {
    return null
  }

  if (sharedBroadcastChannel === null) {
    sharedBroadcastChannel = new BroadcastChannel(AUTH_SYNC_CHANNEL_NAME)
  }

  return sharedBroadcastChannel
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function parseAuthSyncEvent(value: unknown): AuthSyncEvent | null {
  if (!isRecord(value) || typeof value.type !== 'string') {
    return null
  }

  if (value.type === AuthSyncEventType.SESSION_CLEARED) {
    return { type: AuthSyncEventType.SESSION_CLEARED }
  }

  if (
    value.type === AuthSyncEventType.SESSION_ESTABLISHED ||
    value.type === AuthSyncEventType.TOKEN_REFRESHED
  ) {
    const accessToken =
      typeof value.accessToken === 'string' ? toNonEmptyText(value.accessToken) : null

    if (accessToken === null) {
      return null
    }

    return {
      type: value.type,
      accessToken,
    }
  }

  return null
}

// Phát sự kiện đồng bộ phiên sang các tab khác cùng origin qua BroadcastChannel
export function broadcastAuthSync(event: AuthSyncEvent): void {
  const channel = getBroadcastChannel()
  channel?.postMessage(event)
}

// Đăng ký lắng nghe sự kiện đồng bộ phiên từ các tab khác cùng origin
export function subscribeAuthSync(listener: (event: AuthSyncEvent) => void): () => void {
  if (typeof BroadcastChannel !== 'function') {
    return () => undefined
  }

  const channel = new BroadcastChannel(AUTH_SYNC_CHANNEL_NAME)
  const handleMessage = (messageEvent: MessageEvent<unknown>): void => {
    const parsedEvent = parseAuthSyncEvent(messageEvent.data)
    if (parsedEvent !== null) {
      listener(parsedEvent)
    }
  }

  channel.addEventListener('message', handleMessage)
  return () => {
    channel.removeEventListener('message', handleMessage)
    channel.close()
  }
}
