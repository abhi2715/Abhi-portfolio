# Abhishek K S: portfolio ("The Intelligence Core")

Next.js (static export), React, TypeScript and Three.js with custom shaders.
One particle structure changes shape as you scroll, taking the form of each project's architecture.

## Run
    npm install
    npm run dev        # http://localhost:3000
    npm test && npm run typecheck   # tests need Node 22.18 or newer
    npm run build      # static site in ./out

## Pages
- `/`: the main portfolio.
- `/software-engineer`: the same facts, ordered for software engineering roles.

## Where things live
- `lib/content.ts`: text, projects, skills and links.
- `lib/variants.ts`: what differs between the two pages.
- `lib/formations.ts`, `lib/flow.ts`: the 3D shapes and how each one runs on scroll.
- `components/Core.tsx`: rendering, scroll morphing, motion pause.
- `lib/fit.ts`: the job-fit skill list.
