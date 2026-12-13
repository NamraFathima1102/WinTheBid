import { useEffect } from 'react';

export default function usePageTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} · WinTheBid` : 'WinTheBid – Online Auction Platform';
  }, [title]);
}
