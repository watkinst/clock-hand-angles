# Clock Hand Angles
[![CI](https://github.com/watkinst/clock-hand-angles/actions/workflows/ci.yml/badge.svg)](https://github.com/watkinst/clock-hand-angles/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Node.js 26+](https://img.shields.io/badge/node-%3E%3D26-brightgreen.svg)](.nvmrc)

Pick a time on an analog clock and see every other time when the hour and minute hands make the same angle, including the times that fall between whole seconds.

[![Clock Hand Angles showing 3:15:00 on the first clock and 8:45:00 on the second, with the same 7.5° angle between the hour and minute hands](docs/screenshot.png)][1]

Try it live: [Clock Hand Angles][1]

---

## Motivation
A recruiting question I saw on LinkedIn asked for the angle between the hour and minute hands at 3:15pm. One of my peers challenged me to answer it visually with the HTML canvas element. I also wanted to know whether the same angle appears at any other time.

For times in whole seconds, each angle occurs exactly twice every 12 hours, and the second time is always the mirror image of the first: 3:15 and 8:45, for example. The exceptions are 0 and 180 degrees, which occur only once. If you count fractions of a second, each angle occurs 22 times every 12 hours (11 times for 0 and 180 degrees). The **Show all** button steps through all of them on the second clock. Try it on the [live site][1].

---

## Installation
1. Clone the project
    * `git clone https://github.com/watkinst/clock-hand-angles.git`
2. Install dependencies
    * cd into the project folder and run `npm install`
3. Run `npm run dev` and visit the URL it prints (the page updates as you edit the files in the _**src**_ folder)

### Production build
* `npm run build` type checks the code and creates a _**dist**_ folder containing the minified site
* `npm run preview` serves the _**dist**_ folder locally

Requires Node 26 or later.

### Publishing
Pushing to `main` builds the site and publishes it to the live link above, using the GitHub Actions workflow in _**.github/workflows/publish.yml**_. To publish again without a new commit, use the **Run workflow** button in the repo's **Actions** tab.

---

## License
[MIT](LICENSE)

[1]: https://watkinst.github.io/clock-hand-angles/
