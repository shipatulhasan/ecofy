/**
 * Any other soft navigation from inside a modal (category, tag or review links):
 * match the slot with nothing so the modal closes. See the Next.js parallel-routes
 * "Modals" docs.
 */
// Renders nothing, so instant-navigation validation (dev) has nothing to check
// here. Real pages are still validated through their own segment; on unmatched
// URLs this slot and (shop)/default.tsx are all there is, and the 404 would be
// reported as "an error prevented the target segment from rendering".
export const instant = false;

export default function ModalCatchAll() {
  return null;
}
