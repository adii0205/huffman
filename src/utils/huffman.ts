class HuffmanNode {
    char: string;
    freq: number;
    left: HuffmanNode | null;
    right: HuffmanNode | null;

    constructor(char: string, freq: number) {
        this.char = char;
        this.freq = freq;
        this.left = null;
        this.right = null;
    }
}

export class HuffmanCoding {
    private buildHuffmanTree(data: Uint8Array): HuffmanNode {
        const freqMap = new Map<string, number>();

        // Count frequency of each character
        for (let i = 0; i < data.length; i++) {
            const char = String.fromCharCode(data[i]);
            freqMap.set(char, (freqMap.get(char) || 0) + 1);
        }

        // Create a priority queue (min heap)
        const pq: HuffmanNode[] = Array.from(freqMap.entries()).map(
            ([char, freq]) => new HuffmanNode(char, freq)
        );

        // Build Huffman tree
        while (pq.length > 1) {
            pq.sort((a, b) => a.freq - b.freq);
            const left = pq.shift()!;
            const right = pq.shift()!;
            const parent = new HuffmanNode('\0', left.freq + right.freq);
            parent.left = left;
            parent.right = right;
            pq.push(parent);
        }

        return pq[0];
    }

    private buildHuffmanCodes(
        root: HuffmanNode,
        code: string,
        huffmanCodes: Map<string, string>
    ) {
        if (!root) return;

        if (!root.left && !root.right) {
            huffmanCodes.set(root.char, code || '0');
            return;
        }

        this.buildHuffmanCodes(root.left!, code + '0', huffmanCodes);
        this.buildHuffmanCodes(root.right!, code + '1', huffmanCodes);
    }

    compress(data: Uint8Array): { encoded: string; tree: HuffmanNode } {
        const root = this.buildHuffmanTree(data);
        const huffmanCodes = new Map<string, string>();
        this.buildHuffmanCodes(root, '', huffmanCodes);

        let encodedText = '';
        for (let i = 0; i < data.length; i++) {
            const char = String.fromCharCode(data[i]);
            encodedText += huffmanCodes.get(char);
        }

        return { encoded: encodedText, tree: root };
    }

    decompress(encoded: string, tree: HuffmanNode): Uint8Array {
        const result: number[] = [];
        let current = tree;

        for (let i = 0; i < encoded.length; i++) {
            if (encoded[i] === '0') {
                current = current.left!;
            } else {
                current = current.right!;
            }

            if (!current.left && !current.right) {
                result.push(current.char.charCodeAt(0));
                current = tree;
            }
        }

        return new Uint8Array(result);
    }
}