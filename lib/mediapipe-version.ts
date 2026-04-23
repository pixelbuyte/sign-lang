/** Pinned for locateFile CDN URLs (must match installed package). */
export const MEDIAPIPE_HANDS_VERSION = "0.4.1675469240";

export function handsCdnUrl(file: string): string {
  return `https://cdn.jsdelivr.net/npm/@mediapipe/hands@${MEDIAPIPE_HANDS_VERSION}/${file}`;
}
