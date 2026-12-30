# Design ideas

A map of design concepts, the people behind them, and why they connect.

Plain HTML, CSS and JavaScript. There's nothing to install or build: GitHub Pages collects the files below into `map.json`, and the page draws it.

| Where | What |
|---|---|
| `concepts/` | One file for each concept |
| `people/` | One file for each person who has a note. Optional |
| `images/` | The pictures |
| `map.json` | Settings at the top, then the template that collects everything |
| `index.html`, `map.js` | The page |

## Add a concept on the page

1. Open the map once with `?edit` at the end of its address. The Add and Edit buttons stay on in that browser. `?edit=off` hides them again. Visitors don't see them, and only someone with write access to this repository can commit.
2. Press **Add** (or N), fill in the form and press **Continue**.
3. Follow the steps it shows. GitHub opens with the file filled in, and you commit it. With a picture, you first save the renamed copy and drop it on GitHub's upload page.

The map updates a few minutes after the commit. Editing works the same way, except that you copy the new text and paste it over the old file.

## Add a concept by hand

Make a file in `concepts/`. Its name is lowercase words joined by hyphens, like `occams-razor.yml`. Keep the `---` lines. Only `title` is needed.

```yaml
---
title: Occam's razor
field: method
note: |-
  Prefer the explanation with fewer parts.

  A blank line starts a new paragraph.
people:
  - William of Ockham
connects:
  - to: Hick's law
    why: Fewer parts, fewer choices.
pictures:
  - file: occams-razor.webp
    shows: What the picture shows
    credit: Who made it
sources:
  - title: Where you read it
    url: "https://example.org"
---
```

- `field` is one of `interaction`, `perception`, `mind`, `method`, `systems` or `form`. It sets the gradient.
- `connects` works in both directions, so write each connection once, in either concept.
- A name under `people` appears on the map by itself. Add a file in `people/` with `title`, `note` and `sources` to say more about them.
- Put quotes around text that has a colon followed by a space.

### Give a concept a checklist

Add a `checklist` to its file, above `sources`. It shows in the sidebar with a box to tick for each item. `heuristic-evaluation.yml` has one. Only `name` is needed for an item.

```yaml
checklist:
  title: The ten heuristics
  intro: A line about the list
  source: Where the list comes from
  url: "https://example.org"
  items:
    - name: Error Prevention
      asks: "The question to ask of a design"
      file: a-picture-in-images.webp
      shows: "What the picture shows"
```

Ticks stay in the browser of whoever made them. They are never sent anywhere. The Edit form keeps a checklist but can't change it, so change it in the file. Renaming an item forgets its ticks.

If an entry doesn't show up, open the map with editing on: it names files it can't read. The repository's Actions tab shows whether the last update went through.

## Settings

The lines at the top of `map.json`:

- `open_on`: `concepts` or `people`, whichever the map should open on.
- `repo` and `branch`: where the Add form sends you. Change these if the folder moves to another repository. It works there as it is, at the top level or in a folder, as long as GitHub Pages is on.
