# HTML Email Builder

A web-based HTML email builder that outputs **production-ready, email-client-safe HTML** using only `<table>`, `<tr>`, `<td>`, and inline styles (no flexbox, grid, or unsupported CSS).

## Quick Start

```bash
npm install
npm run dev
```

Open http://localhost:5173. Use **Editor** to drag sections and blocks, **Preview** to see the rendered email, and **Code** to view the generated HTML. Use **Copy HTML** / **Download HTML** to export.

## MVP Features

- **Drag-and-drop:** Section, Text, Image, Button, Divider, Spacer from the left palette onto the canvas.
- **Section → content hierarchy:** Add sections at root; add text/image/button/divider/spacer inside a section.
- **Properties panel:** Select a block and edit padding, colors, alignment, text, links, etc.
- **Live preview:** Switch to Preview to see the email in an iframe (desktop width).
- **Export:** Copy full HTML, copy minified HTML, or download `email.html`.

## Component Structure

```
src/
├── main.tsx                 # Entry
├── App.tsx                  # Layout, view mode (editor / preview / code), wires store + components
├── store/
│   └── useEmailDoc.ts       # Document state, add/update/delete blocks, selection
├── types/
│   └── schema.ts            # Block types, EmailDocument, padding/border types
├── render/
│   └── emailHtml.ts         # generateEmailHtml(doc) → table-based HTML string
├── utils/
│   ├── id.ts                # generateId()
│   └── padding.ts           # paddingToStyle()
└── components/
    ├── BlockPalette.tsx     # Draggable block list (Section, Text, Image, …)
    ├── Canvas.tsx           # Drop zones + section/block list, selection
    ├── PropertiesPanel.tsx  # Form for selected block (padding, colors, text, etc.)
    ├── Preview.tsx          # Iframe that renders generated HTML
    └── ExportBar.tsx        # Editor / Preview / Code toggle + Copy / Download
```

## Data Schema (Blocks)

- **Section:** `id`, `type: 'section'`, `padding`, `backgroundColor`, `children: string[]` (block ids).
- **Columns:** (for future) `type: 'columns'`, `columnCount`, `columnIds[]`.
- **Text:** `content`, `padding`, `textColor`, `fontSize`, `lineHeight`, `textAlign`, `border`.
- **Image:** `src`, `alt`, `href?`, `width`, `height`, `padding`, `align`.
- **Button:** `label`, `href`, `padding`, `backgroundColor`, `textColor`, `fontSize`, `align`, `borderRadius`.
- **Divider:** `padding`, `border`.
- **Spacer:** `height`.

Document: `{ rootBlockIds: string[], blocks: Record<string, Block> }`.

## HTML Rendering

- **File:** `src/render/emailHtml.ts`
- **Output:** Tables only; inline styles; 600px content width; wrapper for body/centering.
- **Compatibility:** Gmail, Outlook (desktop), Yahoo, Apple Mail. See `docs/EMAIL_CLIENT_COMPATIBILITY.md`.

## Example Output

See `docs/EXAMPLE_OUTPUT.html` for a sample of the generated HTML.

## Scripts

| Command     | Description        |
|------------|--------------------|
| `npm run dev`    | Start dev server   |
| `npm run build`  | Production build   |
| `npm run preview`| Preview production build |

## Tech Stack

- **Frontend:** React 18, TypeScript
- **Build:** Vite 5
- **State:** React hooks (useState/useCallback) in `useEmailDoc`
- **Styling:** CSS modules (no external CSS in generated email)

## Future / Nice-to-Have

- Undo / Redo
- Duplicate block
- Save / load template (JSON schema)
- Device preview modes (mobile / tablet width)
- Import existing HTML (best-effort parse into blocks)
- Columns block (2–3 columns, nested tables)
- VML fallback for Outlook buttons
- Media queries for responsive stacking where supported
