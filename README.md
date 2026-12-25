# The Flying Dutchman

An order page for a bar. Guests log in, pick drinks by category, put them in the cart (with a button or by dragging),
and order alone or as a group. People who work at the bar can also see the beers in stock.

It is a plain HTML, CSS and jQuery project. There is nothing to build.

## Run it

Open `login.html` in a browser, or start a small web server in this folder:

```
npx http-server -p 8080
```

and go to http://localhost:8080/login.html. You can log in with user name `test` and password `test`.
This user also sees the stock.

Add `?ln=urdu` or `?ln=english` to `index.html`, or use the links at the top, to change the language.

## Test it

You need Node 20 or newer. There is nothing to install.

```
npm test
```

## Layout

- `login.html`, `scripts/login.js`: login
- `index.html`, `scripts/app.js`: the order page
- `Manager.html`, `scripts/Manager.js`: beers in stock
- `scripts/cart.js`: the cart with undo and redo, and the orders. Knows nothing about the page
- `scripts/loader.js`: functions that read the data
- `scripts/Beverages.js`, `scripts/DBLoaded.js`, `scripts/DBStock.js`: the data
- `test`: tests for the cart, the orders and the data functions

Not used by the pages: `DBFilesJSON (not used, only for reference)`, `scripts/Beverages_eng.js`,
`scripts/DBFilesJSON.zip`, `scripts/small_Beer_db.json` and `scripts/ModelFunctions.js`.

## Good to know

- Login, users and orders only exist in the browser. This is a school project: do not use it with real accounts.
- Orders are gone when the page is reloaded.
