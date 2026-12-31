import assert from "node:assert/strict";
import { readImageDimensions } from "./imageSize";

function png(width: number, height: number): Buffer {
  const buffer = Buffer.alloc(24);
  buffer.write("PNG", 1, "ascii");
  buffer.writeUInt32BE(width, 16);
  buffer.writeUInt32BE(height, 20);
  return buffer;
}

{
  const size = readImageDimensions(png(1600, 900));
  assert.deepEqual(size, { width: 1600, height: 900 });
}

{
  const jpeg = Buffer.from([
    0xff, 0xd8, 0xff, 0xc0, 0x00, 0x11, 0x08, 0x03, 0x84, 0x06, 0x40, 0x03,
    0x01, 0x22, 0x00, 0x02, 0x11, 0x01, 0x03, 0x11, 0x01,
  ]);
  assert.deepEqual(readImageDimensions(jpeg), { width: 1600, height: 900 });
}

{
  assert.equal(readImageDimensions(Buffer.from("not-an-image")), null);
}

console.log("imageSize.test.ts ok");
