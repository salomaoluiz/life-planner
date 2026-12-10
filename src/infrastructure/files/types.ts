// Spec 152: a file the user picked, ready for the upload (`blob` on the web, `uri` on a device).
interface PickedAttachment {
  blob?: Blob;
  height?: number;
  name: string;
  size: number;
  type: string;
  uri: string;
  width?: number;
}

type PickResult =
  | { files: PickedAttachment[]; status: "ok" }
  | { status: "cancelled" }
  | { status: "denied" };

export type { PickedAttachment, PickResult };
