# Pavan Sai · Software & VLSI

![Animated illustration of the opening arch](preview.svg)

## Project gallery

![Animated selection of original project illustrations](gallery.svg)

The two previews illustrate the animation style. Open **index.html** with the other files in this directory, or run `python -m http.server 8080` from the repository root. Any static host can serve this site without a build step or API keys.

- Scroll through the arch to see seven projects. Select a project directly, use the arrows, swipe, or focus the artwork and press the left or right arrow key.
- Choose a skills category to separate its layer of the chip and see an example.
- Pause motion on the opening screen. The site starts paused when the device requests reduced motion.

The artwork and in-page examples illustrate the projects. Viora opens the hosted workspace. The six other entries link to source repositories. Local examples do not run the underlying hardware, AI models or market feeds.

### Source

- **index.html** contains the public profile and recognition section.
- **work.js** provides the gallery, examples and skill layers.
- **scenes.js** draws the animated project illustrations.
- **signal.js** draws the opening landscape and controls motion preferences.
- **style.css** controls layout and animation.
