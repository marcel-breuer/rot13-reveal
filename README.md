# rot13-reveal

[![CI](https://github.com/marcel-breuer/rot13-reveal/actions/workflows/ci.yml/badge.svg)](https://github.com/marcel-breuer/rot13-reveal/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

A small TypeScript library that shows contact details such as an email address or phone number only after the visitor clicks a button. It has no runtime dependencies.

> [!IMPORTANT]
> ROT13 is not encryption. The library deters simple scrapers that read rendered markup. It does not protect secrets: ROT13 leaves digits unchanged, and a value passed to `mountRot13Reveal` as plaintext is still readable in your JavaScript source.

## Installation

The package is not on the npm registry yet. Build it from source with [Bun](https://bun.sh) 1.1 or newer and Node.js 24 or newer:

```bash
git clone https://github.com/marcel-breuer/rot13-reveal.git
cd rot13-reveal
bun install
bun run build
```

Then add the local package to your project:

```bash
bun add ../rot13-reveal
```

The build writes ESM, CommonJS, and type declarations to `dist/`.

## Usage

```ts
import { mountRot13Reveal } from "@m-breuer/rot13-reveal";

const container = document.getElementById("contact")!;

const reveal = mountRot13Reveal(container, "hello@example.com", {
  label: "Show email",
  mailtoAfterReveal: true,
});

// Remove the button and listeners, for example when a component unmounts.
reveal.destroy();
```

The helper stores the ROT13-encoded value in a `data-` attribute, renders a button, and decodes the value on click. The button is disabled after the reveal.

## API

### `rot13(input: string): string`

Rotates the letters `A-Z` and `a-z` by 13 places and leaves all other characters unchanged. Applying it twice returns the original string.

### `mountRot13Reveal(container, secretPlaintext, options?)`

Mounts the reveal button in `container` and returns `{ destroy(): void }`.

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | `"Show contact"` | Button text |
| `revealDelayMs` | `number` | `250` | Delay between click and reveal |
| `mailtoAfterReveal` | `boolean` | `false` | Render the revealed value as a `mailto:` link |
| `hardenUi` | `boolean` | `true` | Disable text selection |
| `blockContextMenu` | `boolean` | `false` | Block the context menu |

## Development

```bash
bun install
bun run lint
bun run test
bun run build
```

## License

[MIT](LICENSE)
