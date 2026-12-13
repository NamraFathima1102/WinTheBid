import { useState } from 'react';

export default function CoverImage({ src, alt, className, ...rest }) {
  const [ok, setOk] = useState(true);
  if (!src || !ok) {
    return <div className={className} role="img" aria-label={alt} {...rest} />;
  }
  return <img src={src} alt={alt} className={className} onError={() => setOk(false)} {...rest} />;
}
