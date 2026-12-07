# Menu Search Engine

A vanilla JavaScript menu search and filter that fetches merchant menu data asynchronously, filters it in real time as the user types, and renders the results securely without refreshing the page.

## Features

- Asynchronous data fetching with `fetch()`, `async/await` and `try/catch`
- Real-time search by item name or category (case-insensitive)
- Debounced input (250ms) to avoid unnecessary re-renders
- Secure DOM rendering with `createElement` and `textContent` (no `innerHTML`)
- `DocumentFragment` and `replaceChildren()` for a single DOM update per render
- Loading, error and empty-result states

## Project Structure

| File | Purpose |
|---|---|
| `index.html` | Page structure |
| `style.css` | Styling |
| `menu.js` | Fetching, filtering and rendering (ES module) |
| `menu.json` | Mock API data (12 menu items) |

## How to Run

Serve the folder with a local server, such as the VS Code Live Server extension or `npx serve`. Opening `index.html` directly will not work, because `fetch()` is restricted on `file://` URLs.

To connect a real API, change the `API_URL` constant at the top of `menu.js`.

## How It Works

### Phase 1: Asynchronous fetching

`fetchMenu()` uses `await fetch(API_URL)`, then checks `response.ok`. This check is needed because `fetch()` only rejects on network failure, not on HTTP errors like 404 or 500. If the response is not OK, an error is thrown manually. The body is parsed with `await response.json()`, and everything is wrapped in `try/catch`.

On failure, the function logs the error and **re-throws it** instead of returning an empty array. Returning `[]` would make a failed request look the same as a genuinely empty menu, so the user would see a blank page with no explanation. By re-throwing, the caller can tell the two cases apart and show a clear error message. This also keeps `fetchMenu()` focused on fetching, while the calling code decides what the user sees.

### Phase 2: Event-driven filtering

The full list is stored once in `allItems` and is never modified. On each search, `filterMenu()` builds a new filtered array from that full list. If it filtered the already-filtered list, deleting characters would never bring items back.

`filterMenu()` is a pure function: it takes items and a query, returns a result, and touches nothing else. It trims and lowercases the query, then matches against the item name or category using `includes()`.

The input handler is debounced by 250ms. Each keystroke cancels the previous timer, so filtering and rendering run once after the user pauses instead of on every keystroke.

### Phase 3: Secure DOM rendering

`renderMenu()` builds each item with `createElement`, sets its content with `textContent`, collects the items in a `DocumentFragment`, and swaps them into the list with `replaceChildren()`. This clears and rebuilds the list in a single DOM update. If no items match, it shows a "No items match your search." message.

## Security

The app never uses `innerHTML` with data from the API.

`innerHTML` tells the browser to parse a string as HTML. If a menu item's name contained something like `<img src=x onerror="alert('hacked')">`, the browser would create a real image element and run the attacker's script. This is a cross-site scripting (XSS) attack.

`textContent` treats the string purely as text. The browser displays the characters literally and never parses them as markup, so no element is created and no script can run.

**How to test it:** change an item's name in `menu.json` to `<img src=x onerror="alert('hacked')">` and reload. With `textContent`, the string appears as plain text and no alert fires. Temporarily switching to `innerHTML` makes the alert fire.

## Possible Improvements

- Category filter buttons
- Sorting by price
- Highlighting the matched text in results
- Caching the fetched data