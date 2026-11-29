import { describe, expect, it } from "vitest";
import { canEditWasteLogEntry } from "./wasteRecordPermissions";

describe("canEditWasteLogEntry", () => {
  it("allows users with waste-record permission to edit regular waste entries", () => {
    expect(canEditWasteLogEntry(false, ["action:waste-record"], false)).toBe(true);
  });

  it("does not allow users without waste-record permission to edit regular entries", () => {
    expect(canEditWasteLogEntry(false, ["/waste"], false)).toBe(false);
  });

  it("keeps infectious aggregate entries limited to admins", () => {
    expect(canEditWasteLogEntry(false, ["action:waste-record"], true)).toBe(false);
    expect(canEditWasteLogEntry(true, [], true)).toBe(true);
  });
});