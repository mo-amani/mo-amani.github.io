# muhamadamani.github.io

The personal website of **Muhamad Amani**, PhD candidate in Aerospace Engineering at TU Delft, working on AI-driven design and sustainable materials for additive manufacturing.

**Visit:** [muhamadamani.github.io](https://muhamadamani.github.io) · [Google Scholar](https://scholar.google.com/citations?user=l0rNYxUAAAAJ&hl=en) · [ORCID](https://orcid.org/0000-0001-9647-3109) · [LinkedIn](https://www.linkedin.com/in/muhamad-amani/)

## Games

Three free 3D games that run in the browser, on a computer or a phone. Nothing to install.

| Game | What you do |
|---|---|
| [**Flash: King of the Canal**](https://muhamadamani.github.io/grachtenkat/) | Live as Flash the cat. Wake up on the sofa, slip out through the cat flap and explore a Dutch canal town through his eyes. |
| [**Lettuce Rush**](https://muhamadamani.github.io/lettuce-rush/) | Pick your favourite vegetable, then dodge and jump through an indoor farm to grow it as big as you can. |
| [**Hypha Rush**](https://muhamadamani.github.io/hypha-rush/) | Steer the growing tip of a fungus through dark soil and link every tree root before the sugar runs out. |

All three are built with [Three.js](https://threejs.org). Scores and progress stay in your own browser.

## What's where

| Folder | Contents |
|---|---|
| `_pages/` | Website pages; the home page is `about.md` |
| `_config.yml` | Site name, profile and links |
| `grachtenkat/` | Flash: King of the Canal |
| `lettuce-rush/` | Lettuce Rush |
| `hypha-rush/` | Hypha Rush |

## Run it locally

The website needs Ruby and Bundler:

```bash
bundle install
bundle exec jekyll serve -l -H localhost
```

Then open [localhost:4000](http://localhost:4000).

The games need no build step. To run only those, start any static server in this folder, for example `python3 -m http.server`, and open `localhost:8000/grachtenkat/`.

GitHub Pages publishes every push to `master`.

## Credits

The website is based on the [Academic Pages](https://github.com/academicpages/academicpages.github.io) template, which comes from the [Minimal Mistakes](https://mmistakes.github.io/minimal-mistakes/) theme by Michael Rose (MIT License, see [LICENSE](LICENSE)).
