# Dacha

Personal reading journal for Android 10+. Install Dacha.apk or build with Bash, JDK 21, Android SDK platform 36, Build Tools 36.0.0 and an Android debug key in ~/.android/debug.keystore.

    bash build.sh
    adb install -r Dacha.apk

Keep the same signing key for updates. This is a personal debug-signed build. Books, covers and entries are stored in an app-private atomic JSON file. Android backup is disabled. Clearing storage or uninstalling deletes the library. Large libraries with many covers may be slow because the file is read and rewritten as a whole.

Dacha 1.5 uses typographic paperbacks with geometric prints, generated locally from each title. The app has no Internet permission. Photos from previous versions remain in local storage but are no longer displayed.

The bundled English dictionary uses Princeton WordNet 3.0 (see assets/WordNet.txt). It supports prefix suggestions, exact entries, exception forms, synonyms and examples where supplied. To regenerate assets/lexicon.db, extract https://raw.githubusercontent.com/nltk/nltk_data/gh-pages/packages/corpora/wordnet.zip and run python dictionary.py /path/to/wordnet. No download is needed for building or running the included version.

## Shelves and gestures

Tap the folder-plus icon next to Library and check books to move them there. The pencil manages a custom shelf. Removing a shelf moves its books back to Main shelf. Tap the shelf name to collapse or expand it, and scroll sideways along a row to browse. Sorting applies within each shelf.

Tap a spine to pull the book out. Swipe across the cover to browse the other books, or tap the cover or swipe up to log progress. Swipe right below the cover to return. Swipe across the status tabs to change filters, or swipe on open space to change sections. Drag down on the heading of a sheet to dismiss it without saving. All gestures also have button controls.

The book detail page includes a reading history. New saved page changes record the previous page, new page and time. Earlier sessions are not reconstructed.

## Dacha 1.5

Long shelves scroll horizontally. Short shelves respond to a horizontal swipe by opening a book. The cover view follows the current shelf and sort order across expanded and collapsed groups. A book with an unknown page count displays its page number on the spine.

In Log reading, swipe left or right across the paper for one page forward or back. Drag the ruler, tap the large page number to type, or use the step buttons for larger jumps. Expand Book settings to change the total or reading status. Changes remain a preview until Save. Jumps of up to 12 pages turn one leaf per page. Longer jumps animate 12 representative leaves and keep the exact page number. Reduced motion skips the 3D transitions.

## Dacha 1.6

Tap the pencil on a shelf to change its colour. Main shelf supports the same palette as custom shelves. The Library sort menu includes Added, Words and Notes. Counts sort from highest to lowest within each shelf.

Dictionary → Saved words and the Journal share a book filter. By book groups titles alphabetically, then orders words alphabetically and notes by page. Recent orders by creation time. Personal holds entries without a book. A selected source preselects the book and page when adding an entry. You can change them before saving.

Run `node tests/collections.cjs` from this directory to test grouping and filtering with sample data.

## Dacha 1.7

On Home, use the arrow next to Log reading to cycle through books marked Reading. Tap Log reading for the full editor, or hold it for about a third of a second. Slide up to add pages, down toward the button to reduce the pending change, or left to cancel. Release to save. Undo restores the prior bookmark and removes the new history entry.

## Dacha 1.8

Tap the pixel cat beside Dacha for a heart. The cat also reacts after a quick log. The ASCII meter uses 16 cells and the percentage and page number remain visible. All artwork is generated locally. Reduced-motion settings disable the hop and floating heart animation.

## Dacha 1.9

The launch animation plays when the Android activity starts. Tap to skip. Opening a book lifts and rotates the paperback, then fans the cover and inner pages. Reduced-motion mode skips these effects.

Dictionary and Home show due reviews while the app is open. No notification permissions, background service or network are required. The first review is due 10 minutes after saving a word. A correct recall advances the interval to 1, 3, 7, 14 and then 30 days. A wrong answer or Show answer resets it to 10 minutes. With no due reviews, Quiz yourself in Dictionary starts ungraded practice. The 2.0 quiz formats are described below.

Run node tests/review.cjs and node tests/collections.cjs for offline regression tests.

## Dacha 2.0

Tap the character on Home or book details to choose a persistent reading companion. Its position tracks the current page as a fraction of the total, so enter a total in Book settings to see it move. The arrow next to Log reading lifts the next book from the shelf. A collapsed shelf uses its label as the starting position.

Quiz rounds now draw up to ten entries. The prompt and answer positions shuffle, with typed recall, word and meaning choices, unscrambling, and sentence gaps when saved context or matching dictionary examples are available. Shuffle all words and Practise missed words leave scheduled review times unchanged. Reduced motion skips the book flight and celebrations.
