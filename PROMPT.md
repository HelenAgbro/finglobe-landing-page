# FinGlobe landing page: four changes

You are editing a finished landing page for FinGlobe, a portfolio design concept for a multi-currency banking app. Make the four changes below and leave everything else as it is.

## The project

Plain HTML, CSS and JavaScript. No framework, no build step, no packages. Do not add any.

- `index.html` holds the page.
- `css/styles.css` holds all styles. Breakpoints are 1240, 1000, 640 and 360 px.
- `js/main.js` holds the converter, card controls and motion.
- `assets/` and `fonts/` hold images, icons and Open Sans.

Read all three code files before you edit anything.

**How the motion works.** An element with `data-scene="name"` is a scene. `js/main.js` lists each scene's steps in the `scenes` object as `[milliseconds, action]`. A number in a step adds the class `s1`, `s2` and so on, and the CSS reacts to it. The script adds `.anim` to every scene at the start and `.live` while a scene is on screen. Without `.anim`, a scene shows its finished state. Reuse this system for new motion where it fits.

**Style.** Use the colour variables at the top of `styles.css` (`--purple-1` to `--purple-4`) and the easing variables `--out` and `--pop`. Keep the motion smooth and calm. Animate only `transform`, `translate`, `scale`, `rotate` and `opacity`.

## Change 1: remove the company logo strip

- Delete the whole `<section class="logos" id="company">`, including its headline "Join 1000+ companies already joined" and the comment above it.
- Delete every `.logos` rule in `styles.css`, including those inside media queries.
- The menu link "Company" points to `#company`, which will no longer exist. Change it to "Compare", pointing to `#compare`.
- The hero should now lead straight into "Take Control of Your Financial Future", with roughly 100 px of space between them on desktop.

## Change 2: add motion to the hero

The hero is the first section, with the headline, the bar chart, the QR card and the currency converter.

- When the page loads, the headline, the paragraph and the button rise about 28 px and fade in, one after another, about 0.12 seconds apart.
- The converter panel follows at about 0.35 seconds, then the chart card and the QR card. The chart bars already grow on load. Delay them so that they grow after the chart card has appeared.
- After they arrive, the chart card and the QR card float gently up and down by about 8 px, slowly and out of step with each other. The converter must not float, because people type in it.
- The "Recipient gets" amount counts up from 0.00 to its real value (788.30 by default) in about 1.2 seconds. Reuse the existing `count` and `setCount` functions. If someone types, changes a currency or presses the swap button during the count, stop the count at once and show the correct converted amount.
- Do the entrance in CSS with `animation-fill-mode: backwards`, so the hero is still visible if the script does not run.

## Change 3: make "Watch Your Money Move" hold still while the cards slide

This is `<section class="moments">`.

**Behaviour**

- When the section reaches the top of the screen, it stays fixed in place, heading included, with its content centred vertically.
- As the visitor keeps scrolling down, the row of four cards slides from right to left, tied directly to the scroll position. Scrolling up moves it back.
- When the last card is fully in view, the page carries on scrolling as normal.
- It works the same on desktop, tablet and phone.

**Remove**

- The "Pause motion" button and the left and right arrow buttons, with the whole `.moments__controls` block and its CSS.
- All JavaScript that served them: the `paused` variable, the `[data-motion]` and `[data-dir]` code, and the mouse dragging and arrow key code for the row. Also remove the `.paused` CSS rule.

**How to build it**

- Wrap the section's content in `<div class="moments__pin">`. When pinning is on, add the class `is-pinned` to the section and give the pin `position: sticky; top: 0`, a height of `100svh` with `100vh` as the fallback, and `overflow: clip`.
- The travel distance is the row's `scrollWidth` minus its `clientWidth`, measured before pinning is turned on. Set the section's height to the pin's height plus that distance.
- On scroll, work out the progress from 0 to 1 from the section's position, and move the row with `translate3d`.
- Do not listen to `wheel` or `touchmove`, and do not block normal scrolling. The browser scrolls the page and the row only follows.
- Measure again when the fonts have loaded and when the window is resized. Ignore small height changes under 120 px when the width is unchanged, because phone browsers resize when the address bar hides.
- `position: sticky` stops working if a parent has `overflow: hidden`, `auto` or `scroll`. The body uses `overflow-x: clip`, which is fine. Keep it that way.
- If the section is taller than the screen (a phone held sideways, for example), or the visitor has asked for reduced motion, do not pin. Leave the row as a normal sideways swipe row, so every card can still be reached.
- The small animations inside each card must still start when that card comes into view. The existing `IntersectionObserver` does this already. Do not replace it.

## Change 4: flip the debit cards one by one

This is the "Get a Globally Accepted Mastercard Debit Card" section, `id="card"`, scene name `cards`. It shows a dark card above a light card.

- Keep the current entrance: the dark card rises in, then the light card.
- Then the dark card turns over to show its back, stays there for about a second, and completes the turn to its front. After that the light card does the same. Only one card turns at a time.
- Each half turn takes about 0.9 seconds on the vertical axis (`rotateY`), with `perspective` around 900 px. Going to 180 degrees and then on to 360 keeps it turning in the same direction.
- These step times work well: `[200, 1], [500, 2], [1800, 3], [3600, 4], [4800, 5], [6600, 6]`.
- It plays each time the section comes back into view.
- Build a back for each card in HTML and CSS, in the same colours as its front: a dark magnetic stripe near the top and a white signature strip with `***` on it. No real-looking security code. Mark the back `aria-hidden="true"`.
- Put the front and back inside an inner wrapper with `transform-style: preserve-3d`, and give both faces `backface-visibility: hidden` with the `-webkit-` version for Safari. Do not put `overflow: hidden`, `opacity` or `filter` on that wrapper, because they flatten the 3D effect.
- The security section also uses the class `.bankcard`, inside `#freeze-preview`. That card must not change. Use a new class such as `.bankcard--flip` for the two cards that turn.

## Rules for all four changes

- Respect `prefers-reduced-motion: reduce`: no entrance, floating, counting, pinning or flipping. Everything shows in its finished state.
- No sideways scrolling of the whole page at any width from 340 px up.
- Do not change the wording, colours, fonts or layout of other sections.
- Remove code that is no longer used.

## Order of work

Do one change at a time, in the order above. After each one, tell me in a few plain sentences what you changed and what I should look at in the browser, then wait for me to say "next".

## Before you say it is finished

Check each of these and tell me the result. If you cannot open a browser, say so and give me the list to check myself.

1. The browser console shows no errors.
2. At 1440, 1024, 768 and 390 px wide, the "Watch Your Money Move" section holds still, all four cards are shown, and the page then carries on.
3. On a screen 844 px wide and 390 px high, the cards can be swiped sideways instead.
4. The converter gives 788.30 GBP for 1,000 USD, and typing during the count-up shows the correct amount at once.
5. The two debit cards turn one after the other, and the card in the security section still freezes as before.
6. With reduced motion turned on, everything is visible and still.
7. A search of the code finds no `logos`, `#company`, `data-motion`, `data-dir` or `paused`.
