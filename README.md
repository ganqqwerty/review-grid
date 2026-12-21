# Review Grid

Open [index.html](index.html) in a browser. All files load locally. You can also run `python3 -m http.server 4173 --bind 127.0.0.1` from this folder and open [the local page](http://127.0.0.1:4173/).

This prototype uses nine German travel cards. It keeps grades in memory until you reload the page. It does not read or change your Anki collection. [Anki Flashcards Grid Preview](https://github.com/SamMed05/anki_cards_grid_preview) inspired the grid.

## Hover and uncover

Start [the current demo](index.html). Hover to reveal a word and its meaning. Click the left half for Again or the right half for Good. On a touch screen, tap first and use the grade buttons. You can also use the keys below. Adjust the hover delay in Settings.

- Every grade uncovers part of the scene. After nine grades the next board deals automatically. **Backspace** undoes the previous action even across boards.
- Hard, Good and Easy send an illustrated card to your collection. Select the collection to hear the words again or browse completed pictures.
- A correct answer lights the flame. At 3, 5, 9 and 15 in a row it grows hotter. A new board keeps the streak. Again resets the flame and leaves your collection intact.
- The demo cycles through 45 words and five pictures. It mixes repeat words among new cards. It usually reserves up to three places for repeats and can use more when it runs out of fresh words.

### Compare three ways to handle Again

Switch at the top of the page at any time. Each choice affects the next word you mark Again. The timing below is the earliest board where the word can return.

| Option | What you see | Earliest return |
| --- | --- | --- |
| [Fade](index.html#fade) | The card fades out quietly. | Two boards later |
| [Drift](index.html#drift) | The card floats up and away. | Next board |
| [Echo](index.html#echo) | The word and meaning linger briefly on the picture. | Two boards later |

To compare the effects, try one word with each option on the same board. There is no count or pile of misses. Reduced motion skips all three exit animations and keeps their retry timing.

## Grade a card

Use **Q W E**, **A S D**, and **Z X C** to select cards by row. When no answer is open, **Space** reveals the word under the pointer or the next ungraded card. Press a grade key once the answer is open.

| Key | Grade |
| --- | --- |
| 1 | Again |
| 2 | Hard |
| 3 or Space | Good |
| 4 | Easy |

The current demo only counts progress and successes. It does not schedule future reviews in Anki.

## Earlier demos

[Open the six previous designs](demos.html). They use the original nine words and show a summary at the end of a round.

Start with whatever looks easy. All nine words stay in place until you grade them. You can keep reading the harder ones as you work. Turn on **Reduce motion** in Settings if you want to skip the effects. The app also follows your device’s reduced motion setting.

| Mode | How to check a word | How to grade |
| --- | --- | --- |
| [Stack](demos.html#stack) | Point at a word and press Space or tap the word. | Press Space again for Good or pick a grade. You can also hold the mouse button or a finger on the card and release after the check appears for Good. |
| [Pop](demos.html#pop) | Press a card’s letter or tap the card. | Press the same letter or tap the same card again for Good. All four grade keys also work. |
| [Puzzle](demos.html#puzzle) | Open several answers by clicking or pressing their letters. Select a word again to close it. | Press 1, 2 or 4 to grade the current card. Space and 3 give Good to all open cards together. Esc closes everything without grading. |

**Backspace** undoes a grade or a whole group. **R** plays the word. **T** plays the example. Press **?** for help. A retry keeps the solved positions clear and lets you finish the picture. The original three modes are also available.

## What to compare

Use Restart before each test. Try the same set of easy words, then the harder ones. See if you can keep your eyes on the board, avoid revealing words by mistake, and continue while the reward plays.

- Stack tests one hold and release per known word. It may favor fast review, but releasing by mistake can record a wrong grade.
- Pop tests two presses on the same key without any pointer travel. It requires learning the key positions.
- Puzzle tests whether one confirmation for a group saves effort. Three easy cards take four actions. Check the open cards before you collect them.

## Research behind the demos

[Large A/B tests in two casual games](https://grail.cs.washington.edu/projects/game-abtesting/chi2011/chi2011.pdf) found players spent more time playing with animations. The authors point out that animations also helped explain what happened in the game. In Stack, the animation shows where the word went.

[A CHI 2024 study](https://people.csail.mit.edu/dkao/pdf/3613904.3642656.pdf) found that feedback tied to success helped people feel competent. Hard, Good and Easy earn the effect. Again marks a word for another try. [A separate experiment](https://www.sciencedirect.com/science/article/pii/S1875952118300879) found that moderate and high amounts of feedback worked better than either extreme in an action game. These demos keep movement brief and let you choose the next word immediately.

These studies measured game experience and behavior. They do not establish whether any of the three designs improve recall. The learner judges each answer.

## Original interactions

| Mode | Reveal | Grade |
| --- | --- | --- |
| Click | Click or tap any word. | Choose any of the four grades. Again and Good also appear on the card. |
| Hover | Rest the pointer on the card for 300 ms. | Click anywhere in its left half for **Again** or its right half for **Good**. Touch screens use tap to reveal. |
| Swipe | Press a card and keep holding it. | Slide left for **Again** or right for **Good**. Release when the grade appears. Move back to the start before releasing to cancel. |

For a quick comparison, try the same three cards in each mode. Check whether you can keep your eyes on the card, how often you reveal an answer by accident, and whether you can grade comfortably with one hand.

Settings control the hover delay, automatic audio, and automatic reveal of the next answer. Both automatic actions start off. In the original modes, select a graded card to change its grade. At the end of a round, you can review just the cards you missed.

## Files and assets

- `effects.js` animates temporary copies of the cards so the board stays responsive.
- `journey.js` controls the current demo. `review.js` controls the older demos. `cards.js` contains the original words and `words.js` adds 36 more. Audio files for the added words live in `media/words/`. The s suffix marks a sentence recording. The first nine cards use the 3 × 3 sheet in reading order.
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
