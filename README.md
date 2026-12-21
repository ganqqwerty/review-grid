# Review Grid

Review nine language cards at once. Pick the easiest words first and leave the others on screen while you think. Each grade uncovers part of a picture. Finish the board to see the polar bear come to life.

[Try Review Grid](https://review-grid.ganqturgon.chatgpt.site/) with 45 German travel cards. You can also connect Anki Desktop on the same computer. The app runs in your browser and sends grades directly to AnkiConnect.

[![The learner picks words in any order, marks one for another try and uncovers the polar bear before the next board appears.](docs/images/review.gif)](https://review-grid.ganqturgon.chatgpt.site/)

[Desktop screenshot](docs/images/desktop.png) · [Phone screenshots](#review-on-a-phone) · [Keyboard shortcuts](#grade-a-card)

## Review your Anki cards

1. Open Anki Desktop with [AnkiConnect](https://ankiweb.net/shared/info/2055492159) installed. Leave Anki on the deck list.
2. Open [Review Grid online](https://review-grid.ganqturgon.chatgpt.site/) in a browser on the same computer. The site requires no login. To run locally, start `python3 -m http.server 4173 --bind 127.0.0.1` in this folder and open [Review Grid](http://127.0.0.1:4173/).
3. Choose **Connect Anki**. Allow access in the browser and Anki if asked. If you set an API key in AnkiConnect, enter it when prompted.
4. Choose a deck and select **Review due cards**. Turn on **Include new cards** to fill free spaces with new cards. Each scheduled grade updates Anki immediately. The tile clears once Anki confirms the grade.

The browser calls `http://127.0.0.1:8765` on the computer where you open the page. If Anki blocks your site, open **Tools → Add-ons → AnkiConnect → Config**. Add the exact site origin, `https://review-grid.ganqturgon.chatgpt.site`, to `webCorsOriginList` and restart Anki. Keep `webBindAddress` set to `127.0.0.1`.

Each board uses up to nine cards from the deck and its subdecks. The grid searches for due cards first. These searches can exceed Anki’s daily limits. Every card opens directly to its answer, including long questions, pictures and listening cards. Use Anki for templates that need scripts.

- **Again** brings a missed card back among fresh cards. If Anki has scheduled it for later, the grid marks it **Practice**. Practice grades affect your streak and collection only. When you finish, **Keep practicing** cycles through the cards from this session. If you open a deck with nothing due, **Practice this deck** uses up to 45 cards.
- **Undo** or **Backspace** restores the last action, even across boards. For a saved grade, the grid checks the latest review before using Anki’s collection-wide Undo. Leave Anki on the deck list and avoid other edits during review. If you switch windows, undo the grade in Anki first, then use **Undo** here to restore the grid.
- **Reload** checks Anki for available cards. **Restart** starts at board one and clears the streak, collection and unlocked scenes. Anki keeps grades you already saved.

## Try the demo

Open [index.html](index.html) directly to try 45 German travel cards. The demo keeps grades in memory until you reload the page. [Anki Flashcards Grid Preview](https://github.com/SamMed05/anki_cards_grid_preview) inspired the grid.

Choose **Previous demos** below the board for the [six original review modes](https://review-grid.ganqturgon.chatgpt.site/previous/demos.html#stack) and the [three earlier Again animations](https://review-grid.ganqturgon.chatgpt.site/previous/index.html#drift). Each demo opens in a separate tab and uses sample cards only.

## Hover and uncover

Start [the current demo](index.html). By default, hover to reveal a word and its meaning. Choose **Settings → Flip cards → Click** to require a click instead. The browser remembers that choice. Once the card is open, click the left half for Again or the right half for Good. On a touch screen, tap first and use the grade buttons. You can also use the keys below. Hover opens an answer after 100 ms. In Settings, use the slider or enter a delay from 0 to 1,000 ms. Set it to 0 for an instant reveal.

- Every grade uncovers part of the scene. The bear holds still until you grade the last card. Then the scene plays and the next board deals automatically. Press **Space** or choose **Next board** to skip the scene.
- Hard, Good and Easy send a card to your collection. Select the collection to hear the words again or replay scenes you have unlocked. Choose **Bear scenes** in the header to preview all six at any time.
- The first two correct answers raise the count quietly. The card catches fire at 3, 5, 9 and 15 correct answers in a row. The flame on the counter grows faster and wilder at each step. It turns blue at 15. A new board keeps the streak. Again resets the flame and leaves your collection intact.
- The grid shuffles six scenes every six boards and never shows the same scene twice in a row. The demo cycles through 45 words. It mixes repeat words among new cards. It usually reserves up to three places for repeats and can use more when it runs out of fresh words.

Cards without pictures give the text more room. The collection shows a small initial on a tinted card or a speaker for a listening prompt. On the first demo board, try **W** for text only and **Q** for a picture.

Again makes the card drift away. It returns among fresh words starting on the next board.

## Review on a phone

Tap a word to see the answer. Grade it with the buttons below the example. Tap **Collected** to [browse your cards](docs/images/mobile-collection.png) and replay their audio.

| Reveal a word | Build a streak | Finish the board |
| :---: | :---: | :---: |
| ![The answer for der See with its pronunciation, translation and example](docs/images/mobile-review.png) | ![Five correct answers uncover part of a wave and light the streak counter](docs/images/mobile-streak.png) | ![A polar bear surfs the wave after the ninth card](docs/images/mobile-finish.png) |

<details>
<summary>Preview all six bear animations</summary>

Choose **Bear scenes** in the app to play one at a time. Turn on **Reduce motion** in Settings to skip the animations during review.

| The big flex | One more thing | Polar distortion |
| :---: | :---: | :---: |
| ![The bear flexes for photographers and splits his shirt](docs/images/flex.gif) | ![The bear presents the bearPhone as the stage erupts behind him](docs/images/keynote.gif) | ![The bear plays a solo with a drummer and smashes his guitar](docs/images/concert.gif) |

| Big swell | Moonlit duel | Awakening |
| :---: | :---: | :---: |
| ![The bear jumps off a wave and lands in the spray](docs/images/surf.gif) | ![The bear wins a moonlit sword fight in a flash](docs/images/duel.gif) | ![The bear levitates as a golden spirit appears above him](docs/images/meditation.gif) |

</details>

## Grade a card

Use **Q W E**, **A S D**, and **Z X C** to reveal and highlight cards by row in either mode. Press the same key again or **Esc** to hide the answer without grading. When no answer is open, **Space** reveals the word under the pointer or the next ungraded card. Press a grade key once the answer is open.

| Key | Grade |
| --- | --- |
| 1 | Again |
| 2 | Hard |
| 3 or Space | Good |
| 4 | Easy |

The current demo only counts progress and successes. It does not schedule future reviews in Anki.

**R** plays the word. **T** plays the example. Press **?** for help. Turn on **Reduce motion** in Settings to skip effects.

## Research behind the design

[Large A/B tests in two casual games](https://grail.cs.washington.edu/projects/game-abtesting/chi2011/chi2011.pdf) found players spent more time playing with animations. The authors point out that animations also helped explain what happened in the game. In Review Grid, the animation shows where the word went.

[A CHI 2024 study](https://people.csail.mit.edu/dkao/pdf/3613904.3642656.pdf) found that feedback tied to success helped people feel competent. Hard, Good and Easy earn the effect. Again marks a word for another try. [A separate experiment](https://www.sciencedirect.com/science/article/pii/S1875952118300879) found that moderate and high amounts of feedback worked better than either extreme in an action game. The demo keeps movement brief and let you choose the next word immediately.

These studies measured game experience and behavior. They do not establish whether the design improves recall. The learner judges each answer.

## Files and assets

- `stage.js` draws the bear, the crowd and the props. It uses the same drawing code for the still image and the first frame of the animation.
- `fire.js` draws the streak flame and the fire around each milestone card.
- `effects.js` animates temporary copies of the cards so the board stays responsive.
- `journey.js` controls the current demo. `cards.js` contains the original words and `words.js` adds 36 more. Audio files for the added words live in `media/words/`. The s suffix marks a sentence recording. The first nine cards use the 3 × 3 sheet in reading order.
- `media/0.mp3` through `media/8.mp3` contain the words. Files 9 through 17 contain the matching sentences. I used the German Anna voice in macOS for these local demo clips.
- [DM Sans](media/DM-Sans-LICENSE.txt) and [Lucide](media/lucide-LICENSE.txt) ship with their licenses.
- I used the built-in image generation tool to make [the picture sheet](media/travel.png). The full prompt follows.

<details>
<summary>Image prompt</summary>

Use case: illustration-story. Make one landscape 4:3 illustration sheet, a precise seamless 3x3 matrix of NINE equally sized rectangular travel illustration scenes, each landscape 4:3. No gutters, borders, gaps, type or text anywhere. The grid is for CSS sprite use. Edge-to-edge colored full bleed scenes that extend to touch at the exact 1/3 and 2/3 lines, absolutely no white edges. Same beautiful contemporary vintage travel-poster art throughout, hand drawn editorial flat gouache screen print, crisp clean simplified shapes, subtle paper grain, atmospheric layers. A rich and sophisticated harmonious palette of periwinkle and lavender mountains, apricot sunlight and pink clouds, warm cream, vermilion roofs, deep blue-green and dark navy shadows, turquoise waters. Lovely warm poetic sense of place. No outlines. Each scene has an iconic clearly readable main subject in the center with room around, looks stunning even when small.
TOP LEFT: a shimmering turquoise alpine lake in Bavaria reflecting towering purple alpine mountains, a SMALL bright ivory triangular sailboat in the lake near center, golden peach sunset sun, pale lavender sky with coral clouds, tall dark evergreen pines framing foreground and a tiny village with a church spire by the water. This is a gorgeous travel print.
TOP MIDDLE: close view of a red train arriving alongside a platform at a German train station with a beautiful iron arched glass roof and round clock.
TOP RIGHT: close view of a red vintage bicycle leaning against a pastel wall with green shutters and planters.
MIDDLE LEFT: close view of a hiker with a large yellow backpack hiking up a mountain path through summer meadows.
MIDDLE CENTER: a charming German bakery storefront with striped awning and baguettes and bread in the window.
MIDDLE RIGHT: view of a lovely arched old stone bridge spanning a river through a German town.
BOTTOM LEFT: close up of a vivid red open umbrella held by a pedestrian walking on a rainy German street.
BOTTOM MIDDLE: a steaming cup of coffee and a croissant on a sunny cafe terrace table.
BOTTOM RIGHT: a fairytale German castle with tall pointed blue turrets on a forested mountain at sunset.
Strictly nine scenes, exactly aligned to a regular 3 by 3 grid, no writing, numbers, labels, signs, words, frames or gutters.

</details>

I made the [Puzzle landscape](media/town.png) with the built-in image generation tool.

<details>
<summary>Landscape prompt</summary>

Use case: illustration-story. Create one continuous landscape travel poster illustration in 4:3 landscape format for a German travel language learning game. A glorious panoramic view of a picturesque small Bavarian riverside town at golden hour, with a winding turquoise river and a sunlit old stone bridge with rounded arches across the middle, winding streets with steep gables and half-timbered white houses with warm red tile roofs, a tall elegant church steeple on the right glinting gold, tree covered hills, distant layered blue-purple alpine peaks and gorgeous apricot clouds and a soft glowing golden sun near top left. A small flock of birds, a tiny blue riverboat with white wake, a row of cheerful planters with bright red and peach flowers in the near foreground. Give us an elevated view from a leafy hillside looking down into the valley. Make every region, even the corners, delightful and distinct to explore. Subtle contrasting lighting, warm rays falling on the steeple and river. Highly art directed, sophisticated contemporary vintage travel-poster art, hand drawn editorial flat gouache screen print with subtle paper grain and painterly textured highlights, clean simplified silhouettes, sweeping forms, atmospheric perspective, lovingly detailed architecture. Rich palette of periwinkle and lavender mountains, apricot sunlight and pink clouds, warm cream, vermilion roofs, deep blue-green and dark navy shadows, turquoise water, gold reflections. A magical, warm poetic sense of place. No outlines. One full bleed continuous, natural landscape. Absolutely no lettering or text, no typography, no branding, no frames, no grids or splits or puzzles, no white edges.

</details>

I used the built-in image generation tool for the four additional [scenes](media/journeys.png).

<details>
<summary>Travel scene prompt</summary>

Use case: illustration-story. One beautiful 4:3 landscape illustration sheet for CSS, precisely a two by two matrix of FOUR separate panoramic German travel illustrations. Four matching landscape 4:3 scenes, exactly equal quadrants meeting in the center with no margins or gutters, full bleed. No lettering. Each is a spectacular highly detailed contemporary vintage travel-poster art print, hand drawn editorial flat gouache with subtle paper grain, a sophisticated harmonious palette of rich periwinkle and lavender mountains, apricot sunlight, bright salmon pink clouds, warm cream, vermilion, deep blue-green and dark navy shadows. Strong atmospheric layers, a magical warm sense of light. No outlines. Each picture contains a winding path for the eye to follow through it with rewarding details at the edges of the frame too.
TOP LEFT: A little red electric passenger train on a dramatic curving tall stone viaduct through a pine forest traveling through the sunny Alps, turquoise lake far below surrounded by green rolling hills, white peaks soaring in the distance, yellow and pink wildflowers foreground, high white summer clouds.
TOP RIGHT: A bright German North Sea fishing harbor in summer, an iconic tall red and white striped lighthouse on a grassy headland, red roofed cottages, graceful little white sailboats, deep and light blue turquoise water sparkling under the sun, a few seagulls swooping in the air, beach roses and tall dune grasses in front.
BOTTOM LEFT: A cozy German winter Christmas market at twilight under a deep blue sky with a crescent moon. Snow covered half-timbered houses around a public square filled with glowing wooden market stalls with icicles, warm amber fairy lights, people in coats and scarves strolling in small groups, big decorated fir tree in center, falling snow and warm golden lights in windows.
BOTTOM RIGHT: Dazzling autumn landscape of a German fairytale castle with a cluster of ivory towers with slate blue pointed roofs rising high on a rock amid a forest of bright golden larches and orange red fall foliage. A trail up the mountain in the foreground, a winding river in an epic valley with blue hills and the sun setting in apricot sky, birds in the distance. NO type, no alphabets, no text, no labels, no borders, no gridlines, no film frames, no watermark.

</details>

I used the built-in image generation tool for [the stage backgrounds](media/stages.png). The demo uses the first three panels for the bodybuilding show, the keynote and the rock concert.

<details>
<summary>Stage background prompt</summary>

Use case: illustration-story. Make ONE 4:3 landscape GAME BACKGROUND SPRITE ATLAS of exactly FOUR equally sized 4:3 panels arranged 2 across by 2 down. Seamless full bleed touching at exact 50% of width and height, absolutely zero borders zero frames no gaps. No writing anywhere. It is vital that ALL four are EMPTY STAGES with a large open area for the player character to be drawn separately over the center, like background plates for a 2D animated feature film. Highly polished spectacular vibrant bold color illustration. Crisp graphic cel shaded art, strong lighting, rich color design and wonderful stylized graphic shapes, deep dark cool inks, high contrast lighting and stylish retro grain. No photographic elements. Full bleed. View is from the audience looking toward stage, straight on. Composition has theatrical lights shining inward from upper edges above and down onto EMPTY FLOOR SPACE at the bottom fifth. Each background is a complete tiny world.
TOP LEFT: Sunny over the top California sunset outdoor bodybuilding championship stage under hot orange and golden sky with stylized giant coral sun and yellow vintage radiating sunburst, palm tree silhouettes off at both edges, tiny confetti, warm peach lit cumulus clouds, distant violet mountains, grandstands filled with cheering crowd only far off to the sides with tiny flashes of light, red white blue sports banners on the far rail at sides, footlights. Central EMPTY podium floor occupying lower 20%. Dynamic, celebratory, warm sunset coral, turquoise and gold.
TOP RIGHT: Ultra sophisticated minimal dark midnight blue technology keynote presentation stage with vast blank glossy LED screen, thin abstract brilliant electric blue and pale cyan arcs sweep diagonally in background like atmospheric horizon of planet. Thin row of white spotlights at ceiling. Sleek modern luminous strip lights frame the screen. Floor reflective, light blue rim. Sleek and dramatic launch event. EMPTY STAGE, ZERO PEOPLE on this panel.
BOTTOM LEFT: spectacular purple, magenta and indigo hard rock concert stage empty center, scaffolding trusses at the top edge supporting rows of bright warm golden, violet and cyan stadium PAR spotlights casting dramatic shafts of colored light through smoky air. Huge black stacked speaker cabinets at the left and right far edges. Violet lightning bolts on giant purple LED wall at back, plenty of clear space across stage floor. Clear dark violet mid tones in center for high contrast with a white character. No band, drums or instruments, just the lighting, amps and stage.
BOTTOM RIGHT: an intimate nightclub stage with red velvet curtains lamps and vintage gold stars, the floor empty.
Four rectangles, exact regular 2 by 2 grid. Please keep all full bleed to the edges. Absolutely NO text, typographic characters, logos, numbers, lettering, title, captions, grids, gutters, foreground characters, people on stage or animals in any panel.

</details>

I used the built-in image generation tool for [the landscape backgrounds](media/landscapes.png). The first three panels show the settings for Big swell, Moonlit duel and Awakening.

<details>
<summary>Landscape backgrounds prompt</summary>

Use case: illustration-story. Make ONE landscape 4:3 GAME BACKGROUND SPRITE ATLAS of exactly FOUR equally sized 4:3 panels arranged 2 across by 2 down. Seamless full bleed touching at exact 50% of width and height, absolutely zero borders zero frames no gaps. No writing anywhere. It is vital that ALL four are EMPTY landscapes with a large open area for a character to be drawn separately over the center like background plates for a 2D animated feature film. Highly polished bold color illustration. Crisp graphic cel shaded art, strong lighting, rich color design and wonderful stylized graphic shapes, deep dark cool inks, high contrast lighting and stylish retro grain. No photographic elements. Full bleed. Each background is a complete tiny world.
TOP LEFT: In the barrel of the most magnificent gigantic Hawaiian ocean wave of all time. Giant powerful deep blue wall of water on left curling overhead and breaking towards the right side, white froth and spray. Glowing tropical turquoise and cyan sunlight through the glassy water, curved leading speed lines sweeping from bottom right to top left. At right an opening of peachy yellow blazing sky and distant tiny tropical island. Side view, from the water, the lower third is smooth curved turquoise sloped ocean surface for a surfer. NO people, no surfboard. Dynamic, celebratory, warm sunset, turquoise and gold.
TOP RIGHT: entire panel strictly black and white monochrome cinematic vintage Japanese ink print. Atmospheric feudal Japan samurai duel setting, a deserted windy pampas grass field, long ragged grasses in the wind at both edges. A few dramatic black silhouetted pine trees at right edge, layered distant misty mountains, giant white moon in a moody storm cloud sky. Horizontal empty flat dark windswept dirt path across bottom quarter. Strong dark mid tones and silvery rim light. NO characters.
BOTTOM LEFT: Tibet at dawn, panoramic snow white Himalayas bathed in bright pink and copper sunrise from the right. Layered dark purple ridges, dramatic luminous lavender misty clouds filling valley, soft gold glowing sky. A tiny white and dark red Tibetan Buddhist monastery high up on cliff far to the left. A single thin strand of colorful Tibetan prayer flags crosses upper RIGHT corner. Big wide flat foreground rocky meditation ledge across bottom fifth of panel. Center empty, serene, majestic. No people.
BOTTOM RIGHT: alternate colorful view of Hawaii from the shore, with coconut palm trees in silhouette and tropical ocean waves on a sandy beach in afternoon sunlight.
Four rectangles, exact regular two by two grid. Keep all full bleed to the edges. Absolutely NO text, typographic characters, logos, numbers, lettering, title, captions, grids, gutters, foreground characters, people or animals in any panel.

</details>
