/**
 * Toggle admin sidebar items without removing routes or pages.
 * Set a path to `false` to hide it; set back to `true` to show again.
 */
export const ADMIN_SIDEBAR_ITEM_VISIBILITY: Record<string, boolean> = {
  '/admin/articles': false,
  '/admin/reports': false,
  '/admin/galleries': false,
  '/admin/categories': false,
  '/admin/outreach-requests': false,
};

export function isAdminSidebarItemVisible(url: string): boolean {
  return ADMIN_SIDEBAR_ITEM_VISIBILITY[url] !== false;
}
