import { CART_STORAGE_KEY, serializeCart } from "./cart";
import type { CartItem } from "./cart";

interface CartSnapshot {
  raw: string | null;
  persistent: boolean;
}

const serverSnapshot: CartSnapshot = { raw: null, persistent: true };
let snapshot: CartSnapshot = { raw: "", persistent: true };
let memory = "";
let storageFailed = false;
const listeners = new Set<() => void>();

function updateSnapshot(raw: string, persistent: boolean): CartSnapshot {
  if (raw !== snapshot.raw || persistent !== snapshot.persistent) snapshot = { raw, persistent };
  return snapshot;
}

export function getServerCartSnapshot(): CartSnapshot {
  return serverSnapshot;
}

export function getCartSnapshot(): CartSnapshot {
  if (typeof window === "undefined") return serverSnapshot;
  if (!storageFailed) {
    try {
      memory = window.localStorage.getItem(CART_STORAGE_KEY) ?? "";
    } catch {
      storageFailed = true;
    }
  }
  return updateSnapshot(memory, !storageFailed);
}

function notify() {
  listeners.forEach((listener) => listener());
}

function onStorage(event: StorageEvent) {
  if (event.key === CART_STORAGE_KEY || event.key === null) notify();
}

/** Storage events synchronise other tabs; notify() synchronises this tab. */
export function subscribeToCart(listener: () => void): () => void {
  if (listeners.size === 0) window.addEventListener("storage", onStorage);
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) window.removeEventListener("storage", onStorage);
  };
}

export function writeCart(items: CartItem[]) {
  memory = serializeCart(items);
  if (!storageFailed) {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, memory);
    } catch {
      storageFailed = true;
    }
  }
  updateSnapshot(memory, !storageFailed);
  notify();
}
