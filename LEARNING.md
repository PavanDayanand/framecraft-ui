# Learning path

## 1. Trace an interaction

Open the Keycap Button page and type into Label. Follow the change from the input in `src/main.jsx` to the workbench settings, the props passed to `KeycapButton`, and the usage and prompt strings.

In React DevTools, inspect the button during the change. Then put a breakpoint on the workbench's `set` function in the browser debugger. Check the arguments, resume execution, and confirm that the rendered label and exported text agree. Reset should restore the active theme's default color.

**Checkpoint.** Explain where the state lives, which values are derived, and why the component is usable without the workbench.

## 2. Measure the animation

Open the homepage in a production preview. In Chrome DevTools Performance, record five seconds with the hero visible and another five seconds with motion paused. Compare scripting time, frame activity, and long tasks under the same viewport and CPU throttling settings. Repeat after scrolling the hero offscreen.

Read `src/PixelScene.jsx`. The effect owns the animation frame, observer, and visibility listener and cleans them up. The 320 × 154 drawing buffer and current phase don't belong in React state. A target of 24 updates per second limits drawing frequency. The canvas remains low resolution and CSS scales it up.

For React render measurements, use React DevTools Profiler in the development server. Record a label change and a theme change separately. The label should update the workbench, while switching themes affects both the workbench and hero. Development Strict Mode can repeat effect setup, so use the production preview for browser timing.

**Checkpoint.** Capture before and after traces for one change. Consider caching repeated pixel calculations only if the trace shows drawing is expensive. Bundle weight and runtime cost are separate measurements.

## 3. Follow distribution end to end

Read `scripts/build-registry.mjs`. The TypeScript source is canonical, JavaScript is generated, and each styling variant has a stylesheet. In the workbench, select JavaScript and Tailwind and inspect both Source files. Paste the Install command into a separate shadcn-configured React project, then paste the Usage snippet and check the button. Repeat with a plain CSS variant to see the dependency difference.

If an install fails, open the registry URL directly and check the status, the returned files, and the CLI output before changing component code.

**Checkpoint.** Explain the difference between the catalog app, the reusable component, and the JSON installer payload.

## Initial verification

The first production Vite build reported about 73 kB gzip JavaScript and 1.8 kB gzip CSS. These are bundle sizes, not browser timings. Browser checks covered navigation, editing a label, theme persistence across pages, a variant-specific prompt, and loading both files in the Source selector. Full consumer install and deployment are separate verification steps.


## 4. Compare two stateful previews

On Switchboard Select, change the publication status with the keyboard. Observe how the preview receives a controlled value, while the copied snippet uses `defaultValue` to set the consumer app’s initial choice. Put a breakpoint in the shared setter and compare that interaction with adjusting the Step Meter slider. Inspect the meter’s updated `aria-valuenow` in the accessibility tree.

**Checkpoint.** Explain why the component settings are local to the workbench and why theme is shared. Add one control by changing the preview definition, then verify both the live component and the copied props change.

## 5. Separate preview motion from component motion

Open a component page and switch from Standalone to In context, then change from Desktop to Mobile. Inspect the preview frame in DevTools and the container query on the example panel. The preview tools should change the demo without adding viewport props to the copied component.

Scroll past the main preview, then adjust a slider. Compare the main and floating previews in React DevTools. Change the settings and watch both reflect the same state. Use Back to demo to return, then use Replay and inspect what remounts. Toggle reduced motion in the browser and verify that decorative entrances, pulse loops, and transitions stop.

**Checkpoint.** Record a Chrome Performance trace while changing the Step Meter. Inspect its transform transitions and compare an active preview with a paused one. Explain why the live mini preview is inert and why it shares workbench props.
