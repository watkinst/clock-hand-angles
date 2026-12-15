# Clock Hand Angles
[![CI](https://github.com/watkinst/clock-hand-angles/actions/workflows/ci.yml/badge.svg)](https://github.com/watkinst/clock-hand-angles/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Node.js 26+](https://img.shields.io/badge/node-%3E%3D26-brightgreen.svg)](.nvmrc)

Pick a time on an analog clock and see every other time when the hour and minute hands make the same angle, including the times that fall between whole seconds.

Live link: [Clock Hand Angles][1]

---

## Motivation
Inspired by a recruiting question I saw on LinkedIn that asked what the angle between the minute and hour hands was at 3:15pm. One of my peers challenged me to provide a visual solution using the html canvas element. I also wanted to see if the exact angle that occurred at 3:15 could be found between the hour and minute hands at any other valid time. It turns out that, for times in whole seconds, each exact angle only ever occurs twice, with zero degrees and 180 degrees being the only exceptions to that rule ( they only occur once ). If you include fractions of a second, each angle occurs 22 times every 12 hours ( 11 times for zero and 180 degrees ), and the **Show all** button lets you step through all of them on the second clock. Run the project to see for yourself!

---

## Installation
1. Clone the project
    * `git clone https://github.com/watkinst/clock-hand-angles.git`
2. Install dependencies
    * cd into the project folder and run `npm install`
3. Run `npm run dev` and visit the URL it prints ( the page updates as you edit the files in the _**src**_ folder )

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
