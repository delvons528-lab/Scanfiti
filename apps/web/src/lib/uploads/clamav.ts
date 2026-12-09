import { createConnection, type Socket } from "node:net";

export class MalwareDetectedError extends Error {
  constructor() { super("Uploaded file did not pass malware scanning."); this.name = "MalwareDetectedError"; }
}

function writeAndWait(socket: Socket, chunk: Uint8Array): Promise<void> {
  return new Promise((resolve, reject) => {
    socket.write(chunk, (error) => error ? reject(error) : resolve());
  });
}

export async function scanWithClamAv(bytes: Uint8Array): Promise<void> {
  const host = process.env.CLAMD_HOST;
  const port = Number(process.env.CLAMD_PORT ?? "3310");
  if (!host || !Number.isInteger(port) || port < 1 || port > 65535) throw new Error("ClamAV service is not configured.");

  const socket = createConnection({ host, port });
  socket.setTimeout(120_000);
  try {
    await new Promise<void>((resolve, reject) => {
      socket.once("connect", resolve);
      socket.once("error", reject);
      socket.once("timeout", () => reject(new Error("ClamAV connection timed out.")));
    });
    const responsePromise = new Promise<string>((resolve, reject) => {
      let response = "";
      socket.on("data", (chunk: Buffer) => {
        response += chunk.toString("utf8");
        if (response.includes("\0") || response.includes("\n")) resolve(response);
      });
      socket.on("error", reject);
      socket.on("timeout", () => reject(new Error("ClamAV scan timed out.")));
    });
    await writeAndWait(socket, Buffer.from("zINSTREAM\0", "ascii"));
    const chunkSize = 1024 * 1024;
    for (let offset = 0; offset < bytes.byteLength; offset += chunkSize) {
      const chunk = bytes.subarray(offset, Math.min(offset + chunkSize, bytes.byteLength));
      const length = Buffer.allocUnsafe(4);
      length.writeUInt32BE(chunk.byteLength, 0);
      await writeAndWait(socket, length);
      await writeAndWait(socket, chunk);
    }
    await writeAndWait(socket, Buffer.alloc(4));
    socket.end();
    const response = await responsePromise;
    if (response.includes("FOUND")) throw new MalwareDetectedError();
    if (!response.includes("OK")) throw new Error("ClamAV returned an invalid scan response.");
  } finally {
    socket.destroy();
  }
}
