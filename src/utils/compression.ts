import { HuffmanCoding } from './huffman';

export async function compressFile(file: File): Promise<{ compressed: Blob; tree: any }> {
    const buffer = await file.arrayBuffer();
    const data = new Uint8Array(buffer);
    const huffman = new HuffmanCoding();
    const { encoded, tree } = huffman.compress(data);

    // Convert binary string to Uint8Array for blob creation
    const compressedData = new Uint8Array(Math.ceil(encoded.length / 8));
    for (let i = 0; i < encoded.length; i += 8) {
        const byte = encoded.slice(i, i + 8).padEnd(8, '0');
        compressedData[i / 8] = parseInt(byte, 2);
    }

    return {
        compressed: new Blob([compressedData]),
        tree: tree
    };
}

export async function decompressFile(compressed: Blob, tree: any): Promise<Blob> {
    const buffer = await compressed.arrayBuffer();
    const data = new Uint8Array(buffer);

    // Convert Uint8Array back to binary string
    let binaryString = '';
    for (let i = 0; i < data.length; i++) {
        binaryString += data[i].toString(2).padStart(8, '0');
    }

    const huffman = new HuffmanCoding();
    const decompressed = huffman.decompress(binaryString, tree);

    return new Blob([decompressed]);
}