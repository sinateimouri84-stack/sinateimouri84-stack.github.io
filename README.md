# Sina Teimouri Personal Portfolio

A dark, cyber-security-inspired personal portfolio for Sina Teimouri, an Information Technology student at ADA University.

## Live site

https://sinateimouri84-stack.github.io

## Features

- Responsive layout for desktop, tablet and mobile screens
- Sticky navigation with a mobile hamburger menu
- Animated matrix-style background with an on/off control
- Respect for reduced-motion preferences
- Typed Home-page greeting and glitch text effect
- Scroll progress bar and back-to-top control
- Interactive About-page terminal tabs
- Centered, responsive About-page quick facts
- Wide project cards with supplied cover images, video fallbacks and expandable role details
- Optional canvas driving game on the Home page with keyboard and touch controls
- Smooth page transitions and scroll-reveal effects
- Profile-photo and project-cover fallbacks when preferred image files are absent

## Folder structure

```text
/
|-- index.html
|-- about.html
|-- projects.html
|-- css/
|   `-- style.css
|-- js/
|   |-- main.js
|   `-- game.js
|-- images/
|   |-- profile.jpg.JPG
|   |-- project1.JPG
|   |-- project2.PNG
|   `-- project3.PNG
`-- README.md
```

The site uses plain HTML, CSS and JavaScript only. It does not require a framework, package manager or build tool and can be hosted directly by GitHub Pages.

## Images

The Home page looks for `images/profile.jpg`, then the supplied `images/profile.jpg.JPG`, and displays a terminal-style placeholder if neither photo is available. Each project card looks for its matching `images/project1.jpg`, `images/project2.jpg` or `images/project3.jpg`, then tries the supplied alternate-extension image, and finally the matching YouTube thumbnail.
