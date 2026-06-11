# Frontend Standards — React & TypeScript

These standards apply to **every** frontend component, page, hook, and utility in the project.

---

## Framework

- The frontend **must** be built with **React**.
- Use functional components exclusively — class components are not permitted in new code.

## Language

- **TypeScript** is mandatory. No `.js` or `.jsx` files in the source tree.
- Enable `strict` mode in `tsconfig.json`.
- Every prop, state variable, and function parameter **must** be explicitly typed.
- Avoid `any`; use `unknown` and narrow with type guards when the type is uncertain.

## State Management

- **Redux** with **RTK Query** is the standard for global state management.
- Use Redux slices (`createSlice`) for client-side state.
- Use RTK Query (`createApi`) for all server data fetching, caching, and mutations.
- Local component state (`useState`) is acceptable for UI-only concerns (e.g., toggle visibility, form field values before submission).

## API Communication

- **GraphQL** is the preferred protocol where the backend supports it.
- REST APIs are acceptable when GraphQL is not available.
- All API calls must go through RTK Query endpoints — never call `fetch` or `axios` directly from components.

## Components

- Break the UI into **small, reusable** components.
- Each component should have a single responsibility.
- Aim for components that are under ~150 lines. If a component grows beyond this, extract sub-components.
- Co-locate related files:

```
components/
└── BookingCard/
    ├── BookingCard.tsx
    ├── BookingCard.types.ts
    ├── BookingCard.test.tsx
    └── index.ts
```

## Hooks

- Extract repeated or complex logic into **custom hooks**.
- Name hooks with the `use` prefix (e.g., `useBookingStatus`, `useDebounce`).
- Keep hooks pure and testable — avoid side effects outside of `useEffect`.

## Styling

- Follow the design language defined in the `prototype/` folder (see `instruction.md`).
- Use a consistent styling approach as defined by the project (CSS Modules, Tailwind, styled-components, etc.).
- Never use inline styles for anything beyond one-off dynamic values.

## Additional Rules

- No hardcoded strings that face the user — use an i18n/localisation layer.
- Accessibility (a11y): every interactive element must be keyboard-navigable and have appropriate ARIA attributes.
- All images must have meaningful `alt` text.
