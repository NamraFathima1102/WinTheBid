import { useEffect, useState } from 'react';
import { effectiveStatus } from '../utils/auction';

const listeners = new Set();
let timerId = null;

function subscribe(listener) {
  listeners.add(listener);
  if (timerId == null) {
    timerId = setInterval(() => {
      const now = Date.now();
      listeners.forEach((fn) => fn(now));
    }, 1000);
  }
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0 && timerId != null) {
      clearInterval(timerId);
      timerId = null;
    }
  };
}

function split(ms) {
  if (ms <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, totalMs: 0, isExpired: true };
  }
  const totalSeconds = Math.floor(ms / 1000);
  return {
    days: Math.floor(totalSeconds / 86400),
    hours: Math.floor((totalSeconds % 86400) / 3600),
    minutes: Math.floor((totalSeconds % 3600) / 60),
    seconds: totalSeconds % 60,
    totalMs: ms,
    isExpired: false,
  };
}

export function useNow() {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => subscribe(setNow), []);
  return now;
}

export default function useCountdown(targetIso) {
  const now = useNow();
  const target = targetIso ? new Date(targetIso).getTime() : 0;
  if (!targetIso || Number.isNaN(target)) {
    return split(0);
  }
  return split(target - now);
}

export function useAuctionStatus(auction) {
  const now = useNow();
  return effectiveStatus(auction, now);
}
