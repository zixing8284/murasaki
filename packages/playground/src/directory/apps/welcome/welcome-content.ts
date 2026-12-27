import type { AppId } from '../../../contexts/process/directory'
import { APP_ID } from '../../../contexts/process/directory'
import { ICON } from '../../../lib/icons'

export type WelcomeTopicId = 'get-started' | 'make-it-yours' | 'try-the-programs' | 'about' | 'acknowledgments'

export type WelcomeItemAction
  = | { kind: 'app', appId: AppId }
    | { kind: 'link', href: string }

export interface WelcomeItem {
  id: string
  label: string
  detail: string
  icon: string
  action: WelcomeItemAction
}

export interface WelcomeTopic {
  id: WelcomeTopicId
  label: string
  icon: string
  items: readonly WelcomeItem[]
}

export const NPM_PACKAGE_URL = 'https://www.npmjs.com/package/@murasaki-io/react98'
export const REPOSITORY_URL = 'https://github.com/zixing8284/murasaki'

const GET_STARTED: readonly WelcomeItem[] = [
  {
    id: 'desktop-tour',
    label: 'Browse My Documents',
    detail: 'Browse the sample files on this desktop.',
    icon: ICON.folderMyDocs.sm,
    action: { kind: 'app', appId: APP_ID.MY_DOCUMENTS },
  },
  {
    id: 'component-docs',
    label: 'Read the component docs',
    detail: 'Explore working examples of the React98 controls.',
    icon: ICON.webFile.sm,
    action: { kind: 'app', appId: APP_ID.DOCS },
  },
  {
    id: 'write-a-note',
    label: 'Write a note',
    detail: 'Start a note in Notepad; it stays in this browser.',
    icon: ICON.notepad.sm,
    action: { kind: 'app', appId: APP_ID.NOTEPAD },
  },
  {
    id: 'internet',
    label: 'Browse the web',
    detail: 'Try opening a page in Internet Explorer.',
    icon: ICON.internetExplorer.sm,
    action: { kind: 'app', appId: APP_ID.INTERNET_EXPLORER },
  },
]

const MAKE_IT_YOURS: readonly WelcomeItem[] = [
  {
    id: 'desktop-themes',
    label: 'Change the desktop theme',
    detail: 'Choose colors, wallpaper, icons, and pointers together.',
    icon: ICON.themes.sm,
    action: { kind: 'app', appId: APP_ID.DESKTOP_THEMES },
  },
  {
    id: 'display-properties',
    label: 'Change wallpaper and display',
    detail: 'Choose a background or adjust the desktop appearance.',
    icon: ICON.displaySettings.sm,
    action: { kind: 'app', appId: APP_ID.DISPLAY_PROPERTIES },
  },
  {
    id: 'mouse-properties',
    label: 'Choose a pointer scheme',
    detail: 'Pick the cursor style you prefer.',
    icon: ICON.mouse.sm,
    action: { kind: 'app', appId: APP_ID.MOUSE_PROPERTIES },
  },
  {
    id: 'theme-designer',
    label: 'Create a color scheme',
    detail: 'Set the system colors and save them as a theme.',
    icon: ICON.themes.sm,
    action: { kind: 'app', appId: APP_ID.THEME_DESIGNER },
  },
  {
    id: 'taskbar-properties',
    label: 'Set up the taskbar',
    detail: 'Choose how the taskbar and Start menu look.',
    icon: ICON.taskbar.sm,
    action: { kind: 'app', appId: APP_ID.TASKBAR_PROPERTIES },
  },
]

const TRY_THE_PROGRAMS: readonly WelcomeItem[] = [
  {
    id: 'paint',
    label: 'Paint a picture',
    detail: 'Open Paint and start drawing.',
    icon: ICON.paint.sm,
    action: { kind: 'app', appId: APP_ID.JSPaintApp },
  },
  {
    id: 'media-player',
    label: 'Play sample music',
    detail: 'Listen to the audio files in My Documents.',
    icon: ICON.mediaPlayer.sm,
    action: { kind: 'app', appId: APP_ID.MEDIA_PLAYER },
  },
  {
    id: 'entertainment',
    label: 'Play a classic game',
    detail: 'Open Minesweeper, Solitaire, or another game.',
    icon: ICON.entertainment.sm,
    action: { kind: 'app', appId: APP_ID.ENTERTAINMENT },
  },
  {
    id: 'webamp',
    label: 'Listen with Webamp',
    detail: 'Open the classic music player.',
    icon: ICON.webamp.sm,
    action: { kind: 'app', appId: APP_ID.WEBAMP },
  },
  {
    id: 'outlook',
    label: 'Send an email',
    detail: 'Write a message in Outlook Express.',
    icon: ICON.outlookExpress.sm,
    action: { kind: 'app', appId: APP_ID.OUTLOOK_EXPRESS },
  },
  {
    id: 'community',
    label: 'Visit the community',
    detail: 'Leave a note in the guestbook or chat.',
    icon: ICON.usersGreen.sm,
    action: { kind: 'app', appId: APP_ID.COMMUNITY },
  },
]

const ABOUT: readonly WelcomeItem[] = []

const ACKNOWLEDGMENTS: readonly WelcomeItem[] = [
  {
    id: '98css',
    label: '98.css',
    detail: 'CSS styles — jdan.github.io/98.css',
    icon: ICON.htmlFile.sm,
    action: { kind: 'link', href: 'https://jdan.github.io/98.css/' },
  },
  {
    id: 'winclassic',
    label: 'winclassic',
    detail: 'Theme variable definitions — github.com/tpenguinltg/winclassic',
    icon: ICON.htmlFile.sm,
    action: { kind: 'link', href: 'https://github.com/tpenguinltg/winclassic' },
  },
  {
    id: 'react95',
    label: 'React95',
    detail: 'Component design reference — github.com/react95-io/React95',
    icon: ICON.htmlFile.sm,
    action: { kind: 'link', href: 'https://github.com/react95-io/React95' },
  },
  {
    id: 'daedalos',
    label: 'daedalOS',
    detail: 'Code organization and design — github.com/DustinBrett/daedalOS',
    icon: ICON.htmlFile.sm,
    action: { kind: 'link', href: 'https://github.com/DustinBrett/daedalOS' },
  },
  {
    id: 'win99',
    label: 'win99.dev',
    detail: 'Window chrome reference — win99.dev',
    icon: ICON.htmlFile.sm,
    action: { kind: 'link', href: 'https://win99.dev/' },
  },
  {
    id: 'classic-stylesheets',
    label: 'classic-stylesheets',
    detail: 'Theme resources — github.com/nielssp/classic-stylesheets',
    icon: ICON.htmlFile.sm,
    action: { kind: 'link', href: 'https://github.com/nielssp/classic-stylesheets' },
  },
]

export const WELCOME_TOPICS: readonly WelcomeTopic[] = [
  {
    id: 'get-started',
    label: 'Get Started',
    icon: ICON.help.sm,
    items: GET_STARTED,
  },
  {
    id: 'make-it-yours',
    label: 'Make It Yours',
    icon: ICON.themes.sm,
    items: MAKE_IT_YOURS,
  },
  {
    id: 'try-the-programs',
    label: 'Try the Programs',
    icon: ICON.programGroup.sm,
    items: TRY_THE_PROGRAMS,
  },
  {
    id: 'about',
    label: 'About Murasaki',
    icon: ICON.murasaki.sm,
    items: ABOUT,
  },
  {
    id: 'acknowledgments',
    label: 'Acknowledgments',
    icon: ICON.webFile.sm,
    items: ACKNOWLEDGMENTS,
  },
]

export function getWelcomeTopic(id: WelcomeTopicId): WelcomeTopic {
  return WELCOME_TOPICS.find(topic => topic.id === id) ?? WELCOME_TOPICS[0]!
}
