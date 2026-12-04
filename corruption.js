(() => {
    const page = document.body.dataset.corruption;
    const levels = { '1': 1, '2': 2, '3': 3, '4': 4, '5': 5 };
    const level = levels[page] || 0;

    if (!level) return;

    let seed = level * 1847;
    const random = () => {
        seed = (seed * 16807) % 2147483647;
        return (seed - 1) / 2147483646;
    };

    const substitutions = ['#', '@', '¤', '§', '¥', '!', '?', 'Ø', '░', '█'];

    function corruptText(text) {
        let result = '';
        const letters = text.length;

        for (let i = 0; i < letters; i++) {
            const character = text[i];

            if (!/[A-Za-zÀ-ÿ]/.test(character) || random() >= 0.025 + level * 0.045) {
                result += character;
                continue;
            }

            const action = Math.floor(random() * 4);

            if (action === 0 && i % 3 !== 0) {
                // Retire une lettre.
                continue;
            }

            if (action === 1) {
                // Duplique une lettre.
                result += character + character;
            } else if (action === 2) {
                // Remplace une lettre par un symbole.
                result += substitutions[Math.floor(random() * substitutions.length)];
            } else {
                // Déplace la lettre vers une casse incohérente.
                result += character === character.toUpperCase()
                    ? character.toLowerCase()
                    : character.toUpperCase();
            }
        }

        if (level >= 4) {
            const extraCount = Math.floor((text.length / 38) * level);
            for (let i = 0; i < extraCount; i++) {
                if (random() < 0.7) {
                    result += substitutions[Math.floor(random() * substitutions.length)];
                }
            }
        }

        return result;
    }

    const walker = document.createTreeWalker(
        document.body,
        NodeFilter.SHOW_TEXT,
        {
            acceptNode(node) {
                if (!node.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
                if (node.parentElement?.closest('script, style, img')) return NodeFilter.FILTER_REJECT;
                return NodeFilter.FILTER_ACCEPT;
            }
        }
    );

    const textNodes = [];
    while (walker.nextNode()) textNodes.push(walker.currentNode);

    textNodes.forEach((node) => {
        node.nodeValue = corruptText(node.nodeValue);
    });
})();
