/**
 * Lecture rapide de `lichess_db_puzzle.csv.zst` (CC0). Le fichier est écrit par
 * pzstd : chaque bloc est précédé d'une trame « à sauter » de 12 octets qui
 * donne sa taille compressée. On les décompresse donc un par un, sans tâtonner.
 */
import { closeSync, fstatSync, openSync, readSync } from "node:fs";
import zlib from "node:zlib";

const HEADER = 12;

/** Appelle `onRow(colonnes)` pour chaque puzzle, dans l'ordre du fichier. */
export function readPuzzles(path, onRow) {
  const fd = openSync(path, "r");
  try {
    const { size } = fstatSync(fd);
    const header = Buffer.alloc(HEADER);
    let rest = Buffer.alloc(0);
    let isFirst = true;
    for (let offset = 0; offset < size; ) {
      readSync(fd, header, 0, HEADER, offset);
      if (header.readUInt32LE(0) !== 0x184d2a50) throw new Error(`Bloc inattendu à l'octet ${offset}`);
      const length = header.readUInt32LE(8);
      const block = Buffer.alloc(length);
      readSync(fd, block, 0, length, offset + HEADER);
      offset += HEADER + length;
      const text = Buffer.concat([rest, zlib.zstdDecompressSync(block)]);
      const end = text.lastIndexOf(10) + 1;
      rest = text.subarray(end);
      for (const line of text.toString("latin1", 0, end).split("\n")) {
        if (!line) continue;
        if (isFirst) isFirst = false;
        else onRow(line.split(","));
      }
    }
  } finally {
    closeSync(fd);
  }
}
