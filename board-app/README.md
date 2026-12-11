# My Guy owner board (Base44 build)

Code exported from the Base44 app "My Guy Board" (app id 6b1c4346ea4a877a5ff9c91c), designed by Base44's builder from `docs/OWNER-BOARD-SPEC.md` and `docs/style/`.

- `src/routes/_authed/index.jsx`: the board page
- `src/components/board/`: header, Guy hero, bento grid, crew-colour cards, settings sheet
- `src/lib/board-data.js`: sample data (M&T Plumbing & Heating)
- `base44/entities/`: entity schemas the board reads

This is a snapshot for reference; the live source is the Base44 app. To bring it into the main app, port these components onto the real Business / Interview / ContentPiece / VisibilityCheck data.
