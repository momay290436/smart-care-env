export const WASTE_RECORD_PERMISSION = "action:waste-record";

export function canEditWasteLogEntry(
  isAdmin: boolean,
  grantedPermissions: readonly string[],
  isInfectiousEntry: boolean,
) {
  return isAdmin || (!isInfectiousEntry && grantedPermissions.includes(WASTE_RECORD_PERMISSION));
}