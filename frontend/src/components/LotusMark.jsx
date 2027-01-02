// Approved painted public identity. This is a brand mark, not Lotus geometry.
export function LotusMark({ size = 40 }) {
  return <img src={`${process.env.PUBLIC_URL}/brand/awakening-eden-mark-painted-192.webp`} width={size} height={size}
    alt="Awakening Eden" decoding="async" className="shrink-0" />;
}
