# Scrolling and feedback

These are general design recommendations; specific controls or system settings
can differ.

## Scroll bars

- Scrolling changes the visible part of content, normally without changing its
  selection or keyboard focus. Keep the viewport, selection, and focus as
  separate state.
- Arrow buttons step the view; holding an arrow repeats. Leaving the button
  during the hold stops repetition, and returning before release resumes it.
- Pressing the track pages toward the pointer, preserving some overlap between
  views where practical. Dragging the thumb moves through the content; its
  position and size communicate the current viewport and proportion visible.
- A thumb drag can be cancelled when the pointer leaves its sensitive region
  and resumed when the pointer returns. The exact region and whether a
  particular browser-backed control implements this remain unverified.
- A scroll bar navigates content, whereas a slider changes a value. A progress
  indicator communicates progress and is not an input control.

## Toolbars and status

- Toolbar actions should have keyboard access and normally be available through
  another command route, because a toolbar can be hidden. A property action
  applies to the relevant current selection; an operation needing further input
  waits for that input.
- Explain unlabeled toolbar controls with tooltips. Status areas can display
  contextual information, but should not be the sole channel for information
  essential to completing a task. Don't require users to infer state from color
  alone.
