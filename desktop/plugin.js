// Hermthropic: an unofficial, Claude-inspired look and layout for Hermes Desktop.
// Not affiliated with, endorsed by or sponsored by Anthropic or Nous Research.
//
// Sections: theme, project pages, sidebar, plugin. The embedded font is at the bottom of the file;
// `node tools/embed-fonts.mjs` rebuilds it from fonts/.
import {
  atom,
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  host,
  Input,
  isImeComposing,
  KEYBINDS_AREA,
  ListRow,
  ModelCatalogMenu,
  ModelMenuCloseContext,
  PALETTE_AREA,
  PANES_AREA,
  queryClient,
  requestTheme,
  ROUTES_AREA,
  SESSION_ROW_AREAS,
  SIDEBAR_NAV_AREA,
  SIDEBAR_NAV_PREFS_AREA,
  Textarea,
  THEMES_AREA,
  useQuery,
  useSurfaceDictation,
  useValue
} from '@hermes/plugin-sdk'
import { useEffect, useRef, useState } from 'react'
import { jsx, jsxs } from 'react/jsx-runtime'

const ID = 'hermthropic'
const VERSION = '0.4.0'
const PROJECTS_PATH = '/projects'
const PAGE = 25

// ── Theme ────────────────────────────────────────────────────────────────────

const FALLBACKS = '"Noto Sans Thai", "Sukhumvit Set", "Thonburi", "Leelawadee UI", system-ui, sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol", "Noto Color Emoji", emoji'
const SANS = `system-ui, -apple-system, "Segoe UI", "Adwaita Sans", ${FALLBACKS}`
const SERIF = `"Hermthropic Serif", Georgia, "Noto Serif", ${FALLBACKS}`
const MONO = '"JetBrains Mono", "Adwaita Mono", "DejaVu Sans Mono", "Liberation Mono", ui-monospace, monospace, "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol", "Noto Color Emoji", emoji'

const light = {
  background: '#ffffff', foreground: '#191919',
  card: '#ffffff', cardForeground: '#191919',
  muted: '#f3f3f3', mutedForeground: '#666666',
  popover: '#ffffff', popoverForeground: '#191919',
  primary: '#191919', primaryForeground: '#ffffff',
  secondary: '#f3f3f3', secondaryForeground: '#191919',
  accent: '#f3f3f3', accentForeground: '#191919',
  border: '#0000001a', input: '#0000001a',
  ring: '#257de0', midground: '#257de0', midgroundForeground: '#ffffff', composerRing: '#00000033',
  destructive: '#c93a36', destructiveForeground: '#ffffff',
  sidebarBackground: '#fafafa', sidebarBorder: '#0000001a',
  userBubble: '#f2f2f2', userBubbleBorder: 'transparent'
}

const dark = {
  background: '#191919', foreground: '#efefef',
  card: '#212121', cardForeground: '#efefef',
  muted: '#262626', mutedForeground: '#9f9f9f',
  popover: '#303030', popoverForeground: '#efefef',
  primary: '#efefef', primaryForeground: '#191919',
  secondary: '#303030', secondaryForeground: '#efefef',
  accent: '#303030', accentForeground: '#efefef',
  border: '#ffffff1a', input: '#ffffff1a',
  ring: '#6aabf1', midground: '#6aabf1', midgroundForeground: '#0b0b0b', composerRing: '#ffffff33',
  destructive: '#e5484d', destructiveForeground: '#ffffff',
  sidebarBackground: '#1f1f1f', sidebarBorder: '#ffffff1a',
  userBubble: '#252525', userBubbleBorder: 'transparent'
}

/** Hermes mixes theme seeds into tinted surfaces; these are meant to be flat, so the derived tokens are pinned. */
const surfaces = t => `
  --ui-bg-chrome: ${t.page} !important;
  --ui-bg-sidebar: ${t.sidebar} !important;
  --ui-bg-editor: ${t.card} !important;
  --ui-bg-elevated: ${t.popover} !important;
  --ui-bg-tertiary: ${t.hover} !important;
  --ui-text-primary: ${t.text} !important;
  --ui-text-secondary: ${t.dim} !important;
  --ui-text-tertiary: ${t.dim} !important;
  --ui-text-quaternary: ${t.faint} !important;
  --ui-stroke-primary: ${t.line} !important;
  --ui-stroke-secondary: ${t.line} !important;
  --ui-stroke-tertiary: ${t.hair} !important;
  --ui-chat-surface-background: ${t.page} !important;
  --ui-editor-surface-background: ${t.page} !important;
  --ui-sidebar-surface-background: ${t.sidebar} !important;
  --ui-terminal-surface-background: ${t.page} !important;
  --ui-widget-surface-background: ${t.card} !important;
  --ui-chat-bubble-background: ${t.bubble} !important;
  --ui-chat-bubble-opaque-background: ${t.bubble} !important;
  --ui-row-hover-background: ${t.hover} !important;
  --ui-row-active-background: ${t.active} !important;
  --ui-row-open-background: ${t.hover} !important;
  --ui-control-hover-background: ${t.hover} !important;
  --ui-control-active-background: ${t.active} !important;
  --sidebar-edge-border: ${t.line} !important;
  --composer-fill: ${t.composer} !important;
  --dt-primary-solid: ${t.solid} !important;
  --dt-primary-solid-foreground: ${t.onSolid} !important;
  --ht-composer: ${t.composer};
  --ht-composer-line: ${t.composerLine};
  --ht-shadow-menu: ${t.shadow};`

const LIGHT_SURFACES = surfaces({
  page: '#ffffff', sidebar: '#fafafa', card: '#ffffff', popover: '#ffffff', composer: '#ffffff', composerLine: '#0000001f',
  bubble: '#f2f2f2', text: '#191919', dim: '#666666', faint: '#8c8c8c', line: '#0000001a', hair: '#0000000d',
  hover: '#0000000d', active: '#0000001a', solid: '#191919', onSolid: '#ffffff',
  shadow: '0 8px 24px rgb(0 0 0 / .12), 0 2px 6px rgb(0 0 0 / .08)'
})

const DARK_SURFACES = surfaces({
  page: '#191919', sidebar: '#1f1f1f', card: '#212121', popover: '#303030', composer: '#303030', composerLine: '#ffffff14',
  bubble: '#252525', text: '#efefef', dim: '#9f9f9f', faint: '#777777', line: '#ffffff1a', hair: '#ffffff0d',
  hover: '#ffffff13', active: '#ffffff26', solid: '#efefef', onSolid: '#191919',
  shadow: '0 8px 24px rgb(0 0 0 / .32), 0 2px 6px rgb(0 0 0 / .2)'
})

// Tailwind class names are matched with [class~=…] so no selector here needs escaping.
const SB = "[data-tour='sessions-sidebar']"
const FLAT = `${SB} [data-sessions-mode='flat']`
const ROW = `${SB} [data-slot='context-menu-trigger'].row-hover`
const DIVIDER = "[class~='group/workspace']"
const NOT_HUD = ':not([data-hud-shell] *)'
const EMPTY_CHAT = "html[data-ht-home] [data-chat-surface][data-composer-target='main']:not(:has([data-slot='aui_user-message-root'], [data-slot='aui_assistant-message-root']))"

// Lucide 1.96.0 (ISC licence, see THIRD_PARTY.md), drawn at a thinner stroke and painted with the text colour.
const ICON = {
  add: "<path d='M5 12h14'/><path d='M12 5v14'/>",
  chat: "<path d='M2.992 16.342a2 2 0 0 1 .094 1.167l-1.065 3.29a1 1 0 0 0 1.236 1.168l3.413-.998a2 2 0 0 1 1.099.092 10 10 0 1 0-4.777-4.719'/>",
  check: "<path d='M20 6 9 17l-5-5'/>",
  chevron: "<path d='m6 9 6 6 6-6'/>",
  clock: "<circle cx='12' cy='12' r='10'/><path d='M12 6v6l4 2'/>",
  close: "<path d='M18 6 6 18'/><path d='m6 6 12 12'/>",
  files: "<path d='M15 2h-4a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V8'/><path d='M16.706 2.706A2.4 2.4 0 0 0 15 2v5a1 1 0 0 0 1 1h5a2.4 2.4 0 0 0-.706-1.706z'/><path d='M5 7a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h8a2 2 0 0 0 1.732-1'/>",
  inbox: "<polyline points='22 12 16 12 14 15 10 15 8 12 2 12'/><path d='M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11'/>",
  notes: "<path d='M13.4 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7.4'/><path d='M2 6h4'/><path d='M2 10h4'/><path d='M2 14h4'/><path d='M2 18h4'/><path d='M21.378 5.626a1 1 0 1 0-3.004-3.004l-5.01 5.012a2 2 0 0 0-.506.854l-.837 2.87a.5.5 0 0 0 .62.62l2.87-.837a2 2 0 0 0 .854-.506z'/>",
  instructions: "<path d='M15 12h-5'/><path d='M15 8h-5'/><path d='M19 17V5a2 2 0 0 0-2-2H4'/><path d='M8 21h12a2 2 0 0 0 2-2v-1a1 1 0 0 0-1-1H11a1 1 0 0 0-1 1v1a2 2 0 1 1-4 0V5a2 2 0 1 0-4 0v2a1 1 0 0 0 1 1h3'/>",
  library: "<path d='m16 6 4 14'/><path d='M12 6v14'/><path d='M8 8v12'/><path d='M4 4v16'/>",
  mic: "<path d='M12 19v3'/><path d='M19 10v2a7 7 0 0 1-14 0v-2'/><rect x='9' y='2' width='6' height='13' rx='3'/>",
  more: "<circle cx='12' cy='12' r='1'/><circle cx='19' cy='12' r='1'/><circle cx='5' cy='12' r='1'/>",
  pin: "<path d='M12 17v5'/><path d='M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z'/>",
  pinned: "<g fill='#000'><path d='M12 17v5'/><path d='M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z'/></g>",
  plug: "<path d='M10 22V7a1 1 0 0 0-1-1H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-5a1 1 0 0 0-1-1H2'/><rect x='14' y='2' width='8' height='8' rx='1'/>",
  projects: "<path d='M20 5a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h2.5a1.5 1.5 0 0 1 1.2.6l.6.8a1.5 1.5 0 0 0 1.2.6z'/><path d='M3 8.268a2 2 0 0 0-1 1.738V19a2 2 0 0 0 2 2h11a2 2 0 0 0 1.732-1'/>",
  search: "<path d='m21 21-4.34-4.34'/><circle cx='11' cy='11' r='8'/>",
  send: "<path d='m5 12 7-7 7 7'/><path d='M12 19V5'/>",
  sort: "<path d='m21 16-4 4-4-4'/><path d='M17 20V4'/><path d='m3 8 4-4 4 4'/><path d='M7 4v16'/>",
  stop: "<g fill='#000'><rect width='18' height='18' x='3' y='3' rx='2'/></g>"
}

const iconURL = name =>
  `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='#000' stroke-width='1.6' stroke-linecap='round' stroke-linejoin='round'>${ICON[name]}</svg>`)}")`

const NAV_ICONS = {
  'new-session': 'add', [`${ID}:search`]: 'search', [`${ID}:projects`]: 'projects', artifacts: 'library', cron: 'clock',
  inbox: 'inbox', capabilities: 'plug', [`${ID}:more`]: 'more', messaging: 'chat'
}

const navIconCSS = Object.entries(NAV_ICONS)
  .map(([id, icon]) => `${SB} [data-sidebar='menu-button']:has([data-tour='sidebar-nav-${id}']) > .codicon::before { content: ''; width: 17px; height: 17px; background: currentColor; mask: ${iconURL(icon)} center / contain no-repeat; }`)
  .join('\n')

// Only Hermes' rotating prompts are replaced; "reconnecting" and similar messages still show.
const PROMPTS = [
  'What are we building?', 'Give Hermes a task', "What's on your mind?", 'Describe what you need', 'What should we tackle?', 'Ask anything', 'Start with a goal',
  'Send a follow-up', 'Add more context', 'Refine the request', "What's next?", 'Keep it going', 'Push it further', 'Adjust or continue'
]
const promptField = `[data-slot='composer-rich-input']:is(${PROMPTS.map(text => `[data-placeholder=${JSON.stringify(text)}]`).join(', ')}):is(:empty, [data-empty])::before`

const DOCK = `[data-slot='composer-dock']:not([data-popped-out])${NOT_HUD}`
const HOME = "html[data-ht-home] [data-chat-surface][data-composer-target='main']"
const REPLY = "html [data-slot='aui_assistant-message-content'] .aui-md:not([data-slot='aui_reasoning-text'], [data-slot='aui_reasoning-text'] *)"

const paletteCSS = `
:root {${LIGHT_SURFACES}
}
html.dark {${DARK_SURFACES}
}
`

// Written against Hermes' classic layout. The redesigned one has its own sidebar and composer, so it gets the palette only.
const layoutCSS = `
:root { --paragraph-gap: 0.75rem; --turn-block-gap: 1.25rem; }

/* Sidebar: nav rows */
${SB} [data-slot='sidebar-content'] { padding-inline: 8px; }
${SB} [data-slot='sidebar-menu'] { gap: 2px; }
${SB} [data-sidebar='menu-button'] {
  height: 32px; min-height: 32px; padding: 0 8px; gap: 8px; border-radius: 8px; border-color: transparent !important;
  font-size: 14px; font-weight: 400; color: var(--ui-text-primary);
}
${SB} [data-sidebar='menu-button'] > .codicon {
  width: 20px; height: 20px; display: grid; place-items: center; font-size: 17px !important; color: currentColor;
}
${SB} [data-sidebar='menu-button'] [data-slot='kbd-group'], ${SB} [data-sidebar='menu-button'] > .ml-auto:has(kbd) { display: none; }
${navIconCSS}
${SB} [data-tour='sidebar-nav-new-session'], ${SB} [data-tour='sidebar-nav-cron'] { font-size: 0; }
${SB} [data-tour='sidebar-nav-new-session']::after { content: 'New'; font-size: 14px; }
${SB} [data-tour='sidebar-nav-cron']::after { content: 'Scheduled'; font-size: 14px; }

html[data-ht-less] ${SB} li:has([data-tour='sidebar-nav-${ID}:more']) ~ li { display: none; }

/* The Search row replaces the inline filter, which still appears when its shortcut focuses it. */
${SB} [data-slot='sidebar-content'] > div:has(> [data-slot='search-field']):has(input:placeholder-shown):not(:focus-within) {
  height: 0; padding: 0; overflow: hidden; opacity: 0;
}

/* Sidebar: "Pinned ›" / "Recents ⌄" headers */
${SB} [class~='group/section'] { height: 36px; padding: 0 4px 0 0; }
${SB} [data-sessions-mode] > :first-child > [class~='group/section'] { margin-top: 14px; }
${SB} [data-slot='panel-label'] {
  padding-left: 10px; font-size: 12px; font-weight: 500; letter-spacing: 0; text-transform: none; color: var(--ui-text-tertiary);
}
${SB} [data-slot='panel-label'] > .dither { display: none; }
${SB} [data-slot='panel-label'] > span { line-height: 16px; }
${SB} [class~='group/section-label'] > .codicon-chevron-right { opacity: 1; }
${FLAT} > [data-session-unpin-drop].min-h-32 > [class~='group/section'] [data-slot='panel-label'] > span:last-child { font-size: 0; }
${FLAT} > [data-session-unpin-drop].min-h-32 > [class~='group/section'] [data-slot='panel-label'] > span:last-child::after { content: 'Recents'; font-size: 12px; }

/* Sidebar: chats are plain titles */
${SB} [data-sessions-mode] [data-index] { padding-bottom: 2px; }
${ROW} { min-height: 32px !important; border-radius: 8px; padding-right: 4px; }
${ROW} > div:first-child { padding: 0 4px 0 10px !important; gap: 6px; }
${ROW} span[class*='mt-0.5'] { display: none !important; }
${ROW} [data-slot='row-button'], ${ROW} [data-slot='row-button'] > span { font-size: 14px; line-height: 20px; color: var(--ui-text-primary); }
${ROW} [data-reorder-handle]:not(:has([role='status'])) { display: none; }
${ROW} .session-row-tail { display: none; }
${ROW}:hover [data-row-actions], ${ROW}:focus-within [data-row-actions] { min-width: 22px; }

/* One continuous Recents list. A collapsed date group keeps its heading, so its chats can always be reached. */
${FLAT} [data-index]:has(> ${DIVIDER} > button[aria-expanded='true']) { height: 0; padding: 0; overflow: hidden; }
${FLAT} ${DIVIDER} > button > span:first-child { font-size: 12px; font-weight: 500; letter-spacing: 0; text-transform: none; }
${FLAT} ${DIVIDER} > button > span:last-child { display: none; }

/* Chats filed in a project live on the project's page. The open chat and a running one stay listed. */
${FLAT} > [data-session-unpin-drop] [data-index]:has([data-ht-filed]):not(:has([data-working='true'], [class~='bg-(--ui-row-active-background)'])) { height: 0; padding: 0; overflow: hidden; }
/* A short list is not virtualised, so its rows have no [data-index] wrapper. */
${FLAT} > [data-session-unpin-drop] :not([data-index]) > [data-slot='context-menu-trigger'].row-hover:has([data-ht-filed]):not([class~='bg-(--ui-row-active-background)'], :has([data-working='true'], [class~='bg-(--ui-row-active-background)'])) { display: none; }

/* Header strip sits on the page, with a plain title */
[data-tree-group]:not(:has(${SB})) > [data-panel-header], [data-tree-group]:not(:has(${SB})) > [data-panel-header] [data-zone-tabstrip] {
  background: var(--ui-bg-chrome); --pane-tab-active-bg: var(--ui-bg-chrome); --pane-tab-active-accent: transparent;
}
[data-tree-group]:has(${SB})::after {
  content: ''; position: absolute; inset: 0 0 0 auto; width: 1px; z-index: 5; pointer-events: none; background: var(--ui-stroke-secondary);
}
button[data-variant][data-size]:not([data-size^='icon'], [data-size='grip'], [data-variant='link']), input[data-slot='input'], textarea[data-slot='textarea'] { border-radius: 8px; }
[data-slot='pane-tab'] { max-width: 20rem; border-color: transparent !important; }
[data-slot='pane-tab'][data-pane-tab-id='workspace'] { max-width: 34rem; }
html[data-ht-crumb] [data-pane-tab-id='workspace'] [data-slot='pane-tab-label']::before { content: var(--ht-crumb); flex: none; white-space: pre; font-size: 14px; }
[data-slot='pane-tab-label'], [data-slot='pane-tab-label'] > span {
  font-size: 14px !important; font-weight: 400 !important; letter-spacing: 0 !important; text-transform: none !important;
}
[data-slot='statusbar'] { background: var(--ui-bg-chrome) !important; }

/* Composer: text on top, controls underneath */
html [data-slot='composer-surface']${NOT_HUD} {
  border-radius: 14px; border: 1px solid var(--ht-composer-line) !important; background: var(--ht-composer) !important; box-shadow: none;
}
[data-slot='composer-surface']${NOT_HUD} > .absolute.-z-10 { background: transparent !important; backdrop-filter: none !important; }
${HOME} [data-slot='composer-root']:not([data-popped-out]) .composer-input-row[class*='menu_input_controls'] {
  grid-template-columns: auto minmax(0, 1fr) !important;
  grid-template-areas: "input input" "menu controls" !important;
  row-gap: 6px;
}
${HOME} [data-slot='composer-root']:not([data-popped-out]) .composer-input-row > [class*='grid-area:input'] { min-height: 40px; padding: 6px 6px 0; }
${DOCK} [data-slot='composer-surface'], ${DOCK} [data-slot='composer-fade'] { overflow: visible; }
${DOCK} [data-slot='composer-fade'] { padding: 5.5px 10px; }
${DOCK} .composer-input-row[class*='menu_input_controls'] { min-height: 26px; column-gap: 10px; }
${DOCK} .composer-input-row[class*='menu_input_controls'] > [data-slot='composer-leading-actions'] { align-self: center; translate: none; transform: none; }
${promptField} { content: 'Reply'; color: var(--ui-text-tertiary); }
${HOME} ${promptField} { content: 'How can I help you today?'; }

/* The model row hangs under the box. The two pills meet at one fixed line, so neither moves the other. */
${DOCK} { padding-bottom: 40px; }
${DOCK} :is([data-testid='model-pill'], [data-testid='reasoning-pill']) { position: absolute; top: calc(100% + 9px); font-size: 13px; }
${DOCK} [data-testid='model-pill'] { right: 84px; }
${DOCK} [data-testid='reasoning-pill'] { left: calc(100% - 84px); color: var(--ui-text-tertiary); }
${DOCK}::after {
  content: 'Hermes is an AI and can make mistakes.'; position: absolute; left: 21px; bottom: 11px; font-size: 13px; line-height: 18px; color: var(--ui-text-tertiary); pointer-events: none;
}
${HOME} ${DOCK}::after { content: none; }
[data-slot='composer-rich-input']${NOT_HUD} { font-size: 15px; line-height: 1.5; }

/* New chat: serif greeting with the composer centred under it. The plugin marks <html> while no chat is
   selected; the first message removes the match, so the composer drops to its usual place. */
${EMPTY_CHAT} [data-slot='aui_intro'] { display: none; }
${EMPTY_CHAT} [data-slot='composer-dock']:not([data-popped-out]) { top: calc(50% - 8px); bottom: auto; }
${EMPTY_CHAT} [data-slot='composer-bounds']::before {
  content: var(--ht-greeting); position: absolute; inset: auto 24px calc(50% + 28px); z-index: 1; pointer-events: none;
  font: 430 30px/38px ${SERIF}; color: var(--ui-text-primary); text-align: center;
}

/* Reading column and message text */
:root { --composer-width: 680px !important; }
[data-slot='aui_thread-content'] { max-width: var(--composer-width) !important; margin-inline: auto !important; width: 100% !important; }
[data-slot='composer-dock']:not([data-popped-out]) { width: calc(min(var(--composer-width), calc(100% - 2rem)) + 10px) !important; }
[data-slot='aui_user-message-text'], [data-slot='aui_user-inline-text'] { font-size: 15px !important; line-height: 24px !important; }
[data-slot='aui_reasoning-text'] { color: color-mix(in srgb, var(--ui-text-primary) 74%, transparent) !important; }
[data-slot='aui_assistant-message-content'] .aui-md :where(:not(pre) > code), [data-slot='aui_user-inline-code'] {
  border: 0; border-radius: 4px; padding: 0.08em 0.3em; font-size: 0.88em; background: var(--ui-control-hover-background);
}
[data-slot='aui_assistant-message-content'] .aui-md :where(th, td) { border-color: var(--dt-border); padding: 0.45rem 0.75rem; }
${REPLY}, ${REPLY} :is(p, li, td, th, div, blockquote, ul, ol, h1, h2, h3, h4, h5, h6):not(pre *) { font-family: ${SERIF} !important; }
${REPLY} :is(p, li, td, th, blockquote, ul, ol) { font-size: 15px !important; font-weight: 400 !important; line-height: 22px !important; }
${REPLY} :is(strong, b) { font-weight: 600 !important; }
${REPLY} :is(h1, h2, h3, h4) { font-weight: 600 !important; margin-block: 1.5rem 0.5rem; line-height: 1.35; }
[data-slot='aui_thread-content']${NOT_HUD} { padding-inline: 16px; }
[data-slot='aui_assistant-message-content']${NOT_HUD} { padding-left: 4px; }
.composer-human-message${NOT_HUD} { background: var(--ui-chat-bubble-opaque-background) !important; border: 0; border-radius: 12px; padding: 12px 16px; box-shadow: none; }
[data-slot='aui_user-message-root'] [data-slot='aui_user-bubble-actions'] { width: fit-content; max-width: 78%; margin-left: auto; overflow-wrap: anywhere; }
[data-slot='code-card'], [data-slot='aui_user-fence'], [data-slot='aui_assistant-message-content'] .aui-md [data-streamdown='code-block'] { border-radius: 12px; }

/* Menus and dialogs */
[data-slot='dialog-content'], [data-slot='dropdown-menu-content'], [data-slot='dropdown-menu-sub-content'], [data-slot='context-menu-content'],
[data-slot='context-menu-sub-content'], [data-slot='select-content'], [data-slot='popover-content'] {
  border-radius: 12px; border: 1px solid var(--dt-border); box-shadow: var(--ht-shadow-menu);
}
[data-slot='dropdown-menu-item'], [data-slot='dropdown-menu-sub-trigger'], [data-slot='context-menu-item'], [data-slot='context-menu-sub-trigger'],
[data-slot='select-item'], [data-slot='command-item'] { border-radius: 6px; }
::selection { background: color-mix(in srgb, var(--theme-midground) 30%, transparent); }
`

const isClassic = () => document.documentElement.dataset.shell !== 'portal'

const theme = () => ({
  name: ID,
  label: 'Hermthropic',
  description: 'Flat neutral surfaces, system sans, serif titles and replies',
  colors: light,
  darkColors: dark,
  typography: { fontSans: SANS, fontMono: MONO, baseSize: '16px', lineHeight: '1.6', letterSpacing: '0' },
  customCSS: isClassic() ? paletteCSS + layoutCSS : paletteCSS
})

// ── Projects pages: own stylesheet, so they work under any theme ─────────────

const PAGE_CSS = () => `
${FONT_CSS}
.ht-i { flex: none; display: inline-block; background: currentColor; }
.ht-page { height: 100%; display: flex; flex-direction: column; background: var(--ui-bg-chrome); color: var(--ui-text-primary); font-size: 14px; line-height: 20px; }
.ht-bar { flex: none; height: 44px; display: flex; align-items: center; gap: 12px; padding: 0 17px; border-bottom: 1px solid var(--ui-stroke-secondary); }
.ht-bar button { color: inherit; }
.ht-scroll { flex: 1; min-height: 0; overflow-y: auto; }
.ht-wrap { max-width: 1120px; margin: 0 auto; padding: 24px 24px 64px; }
.ht-h1 { margin: 0; font: 430 24px/32px ${SERIF} !important; color: var(--ui-text-primary); overflow-wrap: anywhere; }
.ht-dim { color: var(--ui-text-tertiary); }
.ht-link { background: none; border: 0; padding: 0; color: inherit; cursor: pointer; font: inherit; }
.ht-link:hover { text-decoration: underline; text-underline-offset: 3px; }
.ht-icon { display: grid; place-items: center; width: 28px; height: 28px; border: 0; border-radius: 8px; background: none; color: inherit; cursor: pointer; }
.ht-icon:hover { background: var(--ui-control-hover-background); }
.ht-cols { display: grid; grid-template-columns: minmax(0, 1fr) 320px; gap: 62px; margin-top: 32px; align-items: start; }
.ht-page { container-type: inline-size; }
@container (max-width: 820px) { .ht-cols { grid-template-columns: minmax(0, 1fr); gap: 24px; } .ht-side { order: 2; } }
.ht-box { display: flex; flex-direction: column; border: 1px solid var(--ht-composer-line, var(--ui-stroke-secondary)); border-radius: 14px; background: var(--ht-composer, var(--ui-bg-elevated)); cursor: text; }
.ht-box textarea { resize: none; border: 0; outline: 0; background: none; color: inherit; font: inherit; font-size: 15px; line-height: 22px; padding: 11px 15px 0; min-height: 48px; max-height: 240px; field-sizing: content; }
.ht-box textarea::placeholder { color: var(--ui-text-tertiary); }
.ht-boxfoot { display: flex; align-items: center; gap: 4px; padding: 0 7px 7px; min-height: 45px; }
.ht-boxfoot .ht-title { font-size: 13px; }
.ht-send { display: grid; place-items: center; width: 32px; height: 32px; border: 0; border-radius: 8px; cursor: pointer; background: var(--dt-primary-solid); color: var(--dt-primary-solid-foreground); }
.ht-send:disabled { opacity: .35; cursor: default; }
.ht-label { margin: 28px 0 4px; color: var(--ui-text-tertiary); }
.ht-row { width: 100%; min-height: 53px; display: flex; align-items: center; gap: 16px; border: 0; border-bottom: 1px solid var(--ui-stroke-tertiary); background: none; color: inherit; font: inherit; text-align: left; padding: 0; }
button.ht-row { cursor: pointer; }
button.ht-row:hover .ht-title { text-decoration: underline; text-underline-offset: 3px; }
.ht-title { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.ht-side .ht-row { gap: 12px; }
.ht-side .ht-row > .ht-i { color: var(--ui-text-tertiary); }
.ht-dot { width: 7px; height: 7px; border-radius: 50%; background: var(--ui-accent); flex: none; }
.ht-head { display: flex; align-items: center; justify-content: space-between; gap: 16px; }
.ht-search { display: flex; align-items: center; gap: 8px; height: 40px; margin: 24px 0 20px; padding: 0 12px; border: 1px solid var(--ui-stroke-secondary); border-radius: 10px; }
.ht-search input { flex: 1; min-width: 0; border: 0; outline: 0; background: none; color: inherit; font: inherit; }
.ht-btn { flex: none; height: 28px; padding: 0 9px; border: 0; border-radius: 8px; background: var(--dt-primary-solid); color: var(--dt-primary-solid-foreground); font-size: 14px; cursor: pointer; }
.ht-list { max-width: 1008px; padding: 66px 32px 64px; }
.ht-list .ht-head { margin-bottom: 52px; }
.ht-tools { display: flex; align-items: center; gap: 4px; }
.ht-tools .ht-btn { margin-left: 8px; }
.ht-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
@container (max-width: 620px) { .ht-grid { grid-template-columns: minmax(0, 1fr); } }
.ht-card { position: relative; height: 64px; display: flex; align-items: center; gap: 12px; padding: 0 16px; border-radius: 12px; background: color-mix(in srgb, var(--ui-text-primary) 4%, transparent); }
.ht-card:hover { background: color-mix(in srgb, var(--ui-text-primary) 7%, transparent); }
.ht-tile { flex: none; display: grid; place-items: center; width: 32px; height: 32px; border-radius: 8px; background: color-mix(in srgb, var(--ui-text-primary) 6%, transparent); color: var(--ui-text-tertiary); }
.ht-open { flex: 1; min-width: 0; display: grid; border: 0; padding: 0; background: none; color: inherit; font-size: 14px; line-height: 20px; text-align: left; cursor: pointer; }
.ht-open::after { content: ''; position: absolute; inset: 0; border-radius: 12px; }
.ht-open small { font-size: 13px; color: var(--ui-text-tertiary); }
.ht-pin { position: relative; z-index: 1; flex: none; display: grid; place-items: center; width: 26px; height: 26px; border: 0; border-radius: 8px; background: color-mix(in srgb, var(--ui-text-primary) 9%, transparent); color: inherit; cursor: pointer; }
.ht-card .ht-pin[aria-pressed='false']:not(:focus-visible) { opacity: 0; }
.ht-card:hover .ht-pin { opacity: 1 !important; }
.ht-chips { display: flex; flex-wrap: wrap; gap: 6px; padding: 10px 12px 0; }
.ht-chip { display: flex; align-items: center; gap: 4px; max-width: 220px; height: 26px; padding: 0 4px 0 10px; border-radius: 8px; background: var(--ui-control-hover-background); font-size: 13px; }
.ht-under { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 10px 16px 0; font-size: 13px; line-height: 20px; }
.ht-under button { display: flex; align-items: center; gap: 4px; min-width: 0; border: 0; padding: 0; background: none; color: inherit; cursor: pointer; }
.ht-form { display: grid; gap: 14px; }
.ht-folders { display: grid; align-content: start; height: min(320px, 45vh); overflow-y: auto; margin: 0 -8px; }
.ht-folders > button { display: flex; align-items: center; gap: 10px; min-height: 34px; padding: 0 8px; border: 0; border-radius: 8px; background: none; color: inherit; font: inherit; font-size: 14px; text-align: left; cursor: pointer; }
.ht-folders > button:hover { background: var(--ui-control-hover-background); }
.ht-folders > button:focus-visible { outline: 2px solid var(--ui-accent); outline-offset: -2px; }
.ht-folders > input { margin: 4px 8px; width: auto; }
.ht-folders > .ht-dim { padding-inline: 8px !important; }
.ht-form label { display: grid; gap: 6px; font-size: 13px; }
.ht-notes { display: grid; gap: 6px; font-size: 13px; line-height: 18px; }
.ht-side .ht-notes { margin-top: 14px; }
.ht-notes textarea { width: 100%; min-height: 160px; max-height: 50vh; field-sizing: content; resize: none; border: 1px solid var(--ui-stroke-secondary); border-radius: 10px; padding: 10px 12px; background: color-mix(in srgb, var(--ui-text-primary) 4%, transparent); color: var(--ui-text-primary); font: inherit; font-size: 14px; line-height: 20px; outline: none; }
.ht-notes textarea:focus-visible { border-color: var(--ui-text-quaternary); outline: none !important; }
.ht-notes > .ht-dim { min-height: 18px; }
.ht-notes-title { display: flex; gap: 8px; min-width: 0; }
.ht-notes-title .ht-dim { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.ht-notes-pick { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 8px; }
.ht-notes-pane { height: 100%; display: flex; flex-direction: column; padding: 10px 14px 12px; border-left: 1px solid var(--ui-stroke-secondary); background: var(--ui-bg-chrome); color: var(--ui-text-primary); font-size: 14px; line-height: 20px; }
html[data-shell='portal'] .ht-notes-pane { padding-top: 48px; }
.ht-notes-pane > .ht-notes { flex: 1; min-height: 0; grid-template-rows: minmax(0, 1fr) auto; margin-top: 6px; }
.ht-notes-pane textarea { height: 100%; max-height: none; field-sizing: fixed; border: 0; border-radius: 0; padding: 0; background: none; }
.ht-page :is(button, input, textarea):focus-visible { outline: 2px solid var(--ui-accent); outline-offset: 2px; }
.ht-box textarea:focus-visible, .ht-search input:focus-visible { outline: none; }
`

// ── Data ─────────────────────────────────────────────────────────────────────

const $open = atom(null)
const $filed = atom(new Map()) // chat id -> its project, for named projects only
const $pins = atom([])
const $name = atom('') // shown in the new-chat greeting
let store = null

function togglePin(id) {
  const pins = $pins.get()

  $pins.set(pins.includes(id) ? pins.filter(pin => pin !== id) : [...pins, id])
  store.set('pins', $pins.get())
}

const profileNow = () => host.state.profile.get() || 'default'
const refresh = () => queryClient.invalidateQueries({ queryKey: [ID] })
const fail = (error, message) => host.notifyError(error, message)
const rootOf = project => project?.primary_path || project?.folders?.[0]?.path || ''

const listProjects = async profile => (await host.request('projects.list', { profile })).projects ?? []
const projectTree = async profile => (await host.request('projects.tree', { preview_limit: 1, profile })).projects ?? []

async function projectChats(profile, id) {
  const { project } = await host.request('projects.project_sessions', { profile, project_id: id })
  const rows = new Map()

  for (const repo of project?.repos ?? []) {
    for (const lane of repo.groups ?? []) {
      for (const chat of lane.sessions ?? []) {
        rows.set(chat.id, chat)
      }
    }
  }

  return [...rows.values()].sort((a, b) => chatTime(b) - chatTime(a))
}

const chatTime = chat => chat.last_active ?? chat.started_at ?? 0

/** Remember which chats belong to a named project, under both ids a sidebar row may use. */
async function syncFiled() {
  const profile = profileNow()
  const named = (await projectTree(profile)).filter(node => !node.isAuto && !node.isNoProject && node.sessionCount > 0)
  const ids = new Map()

  for (const node of named) {
    for (const chat of await projectChats(profile, node.id)) {
      const project = { id: node.id, name: node.label }
      ids.set(chat.id, project)

      if (chat._lineage_root_id) {
        ids.set(chat._lineage_root_id, project)
      }
    }
  }

  const before = $filed.get()

  if (ids.size !== before.size || [...ids].some(([id, project]) => before.get(id)?.id !== project.id || before.get(id).name !== project.name)) {
    $filed.set(ids)
  }
}

function shortDate(seconds) {
  if (!seconds) {
    return ''
  }

  const date = new Date(seconds * 1000)
  const now = new Date()

  if (date.toDateString() === now.toDateString()) {
    return date.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })
  }

  return date.toLocaleDateString(undefined, {
    day: 'numeric',
    month: 'short',
    ...(date.getFullYear() === now.getFullYear() ? {} : { year: 'numeric' })
  })
}

function syncFromHash() {
  const query = window.location.hash.match(/^#\/projects\?(.*)$/)?.[1]

  $open.set(query ? new URLSearchParams(query).get('project') : null)
}

function openProject(id) {
  $open.set(id)
  host.navigate(id ? `${PROJECTS_PATH}?project=${encodeURIComponent(id)}` : PROJECTS_PATH)
}

/** Ctrl/middle-click: keep a project open in a tab of its own. */
function openProjectTab(project) {
  host.openWorkspace(`${ID}:${project.id}`, { title: project.name, render: () => jsx(ProjectDetail, { id: project.id, tab: true }) })
}

const openOnClick = project => ({
  onAuxClick: event => event.button === 1 && openProjectTab(project),
  onClick: event => (event.ctrlKey || event.metaKey ? openProjectTab(project) : openProject(project.id))
})

const IMAGE = /\.(?:png|jpe?g|gif|webp|bmp)$/i
const baseName = path => path.split(/[\\/]/).pop()

// ── Where the folders are ────────────────────────────────────────────────────
// Project folders are on the computer Hermes runs on. The app's own folder dialog, file manager and file
// calls only reach the computer the window is on, and a web page has none of them. So unless both are the
// same computer, folder buttons use FolderDialog, and reads and saves go through the Hermes server.

const inBrowser = () => document.documentElement.dataset.hermesDesktopHost === 'browser'
const isHere = () => !inBrowser() && host.state.connectionId.get() === 'local'

// Name the connection: without it the request goes to the window's primary server, not the project's.
const server = (path, body) => window.hermesDesktop.api({ body, connectionId: host.state.connectionId.get(), method: body ? 'POST' : 'GET', path, profile: profileNow() })

const readFolder = path => isHere() ? window.hermesDesktop.readDir(path) : server(`/api/fs/list?path=${encodeURIComponent(path)}`)
const readText = path => isHere() ? window.hermesDesktop.readFileText(path, { full: true }) : server(`/api/fs/read-text?full=1&path=${encodeURIComponent(path)}`)
const saveText = (path, content) => isHere() ? window.hermesDesktop.writeTextFile(path, content) : server('/api/fs/write-text', { content, path })

const parentOf = path => {
  const up = path.replace(/[\\/]+$/, '').replace(/[^\\/]+$/, '')

  return up.length > 1 && !/^[A-Za-z]:[\\/]$/.test(up) ? up.slice(0, -1) : up || path
}
const joinPath = (folder, name) => {
  const slash = folder.includes('\\') ? '\\' : '/'

  return folder.endsWith(slash) ? folder + name : folder + slash + name
}

/** Returns [pick, dialog]: pick({ title }) resolves to a folder path or undefined; render dialog somewhere. */
function useFolderPicker() {
  const [ask, setAsk] = useState(null)

  const pick = async ({ title }) => {
    if (isHere()) {
      return (await window.hermesDesktop.selectPaths({ directories: true, title }))?.[0]
    }

    return new Promise(resolve => setAsk({ resolve, title }))
  }

  const close = path => {
    ask.resolve(path)
    setAsk(null)
  }

  return [pick, ask && jsx(FolderDialog, { key: 'folders', onClose: close, title: ask.title })]
}

/** Without `root` it chooses a folder. With `root` it shows that folder, and clicking a file downloads it. */
function FolderDialog({ onClose, root, title }) {
  const [path, setPath] = useState(root ?? '')
  const [rows, setRows] = useState(null)
  const [problem, setProblem] = useState('')
  const [naming, setNaming] = useState(null) // null: not making a folder
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    let live = true

    const load = async () => {
      if (!path) {
        const { cwd } = await server('/api/fs/default-cwd').catch(() => ({}))

        return live && setPath(cwd || '/')
      }

      setRows(null)
      setProblem('')

      const { entries = [], error } = await readFolder(path)

      if (error) {
        throw new Error(error)
      }

      // Hidden folders last.
      const shown = entries.filter(entry => root || entry.isDirectory)
      live && setRows([...shown.filter(entry => !entry.name.startsWith('.')), ...shown.filter(entry => entry.name.startsWith('.'))])
    }

    load().catch(() => live && setProblem('This folder could not be opened.'))

    return () => {
      live = false
    }
  }, [path])

  const go = next => {
    setNaming(null)
    setPath(next)
  }

  const make = async () => {
    const name = naming.trim()

    if (busy || !name || name === '.' || name === '..' || /[\\/]/.test(name)) {
      return
    }

    setBusy(true)

    try {
      const target = joinPath(path, name)
      await server('/api/files/mkdir', { path: target })
      go(target)
    } catch (error) {
      fail(error, 'Could not make the folder')
    } finally {
      setBusy(false)
    }
  }

  const download = entry => window.hermesDesktop
    .saveGatewayFile({ connectionId: host.state.connectionId.get(), path: entry.path, profile: profileNow(), suggestedName: entry.name })
    .catch(error => fail(error, `Could not download ${entry.name}`))

  const atTop = !path || path === root || parentOf(path) === path

  return jsx(Dialog, {
    onOpenChange: open => !open && onClose(),
    open: true,
    children: jsxs(DialogContent, {
      children: [
        jsxs(DialogHeader, {
          children: [
            jsx(DialogTitle, { children: title }),
            jsx(DialogDescription, { style: { overflowWrap: 'anywhere' }, children: !path ? 'Loading…' : root ? `${path}. Click a file to download it.` : path })
          ]
        }),
        jsxs('div', {
          className: 'ht-folders',
          children: [
            !atTop && jsxs('button', { onClick: () => go(parentOf(path)), type: 'button', children: [jsx('span', { style: { display: 'grid', transform: 'rotate(180deg)' }, children: jsx(Icon, { name: 'chevron', size: 16 }) }), 'Up one folder'] }),
            naming !== null && jsx(Input, {
              'aria-label': 'New folder name',
              autoFocus: true,
              disabled: busy,
              onChange: e => setNaming(e.target.value),
              onKeyDown: event => {
                if (event.key === 'Enter' && !isImeComposing(event)) {
                  event.preventDefault()
                  void make()
                }
              },
              placeholder: 'New folder name, then Enter',
              value: naming
            }),
            problem && jsx(Dim, { children: problem }),
            !problem && !rows && jsx(Dim, { children: 'Loading…' }),
            rows && !rows.length && jsx(Dim, { children: root ? 'This folder is empty.' : 'No folders in here.' }),
            rows?.map(entry =>
              jsxs('button', {
                onClick: () => entry.isDirectory ? go(entry.path) : download(entry),
                title: entry.isDirectory ? entry.path : `Download ${entry.name}`,
                type: 'button',
                children: [jsx(Icon, { name: entry.isDirectory ? 'projects' : 'files', size: 16 }), jsx('span', { className: 'ht-title', children: entry.name })]
              }, entry.path)
            )
          ]
        }),
        jsxs(DialogFooter, {
          children: root
            ? [jsx(Button, { onClick: () => onClose(), type: 'button', variant: 'secondary', children: 'Close' }, 'close')]
            : [
                jsx(Button, { disabled: !rows || naming !== null, onClick: () => setNaming(''), type: 'button', variant: 'ghost', children: 'New folder' }, 'new'),
                jsx(Button, { onClick: () => onClose(), type: 'button', variant: 'ghost', children: 'Cancel' }, 'cancel'),
                jsx(Button, { disabled: !rows, onClick: () => onClose(path), type: 'button', children: 'Choose this folder' }, 'choose')
              ]
        })
      ]
    })
  })
}

/** A picked path means nothing to a Hermes on another computer, so there the file itself is sent. The browser has already uploaded it. */
async function attachFile(live, path) {
  const image = IMAGE.test(path)
  const name = baseName(path)

  if (isHere() || inBrowser()) {
    return host.request(image ? 'image.attach' : 'file.attach', { ...live, path, ...(image ? {} : { name }) })
  }

  const url = await window.hermesDesktop.readFileDataUrlForAttach(path)

  return image
    ? host.request('image.attach_bytes', { ...live, content_base64: url.slice(url.indexOf(',') + 1), filename: name })
    : host.request('file.attach', { ...live, data_url: url, name })
}

/** The chat has no stored row until its first message lands, so send first and open second. */
async function startChat(project, { choice, files, text }) {
  const profile = profileNow()
  const params = {
    cwd: rootOf(project),
    cwd_explicit: true,
    profile,
    ...(choice.model && { model: choice.model, provider: choice.provider }),
    ...(choice.effort && { reasoning_effort: choice.effort })
  }
  let chat

  try {
    chat = await host.request('session.create', { ...params, project_id: project.id })
  } catch (error) {
    if (!/project_id/.test(String(error?.message ?? error))) {
      throw error
    }

    chat = await host.request('session.create', params) // older backend: the folder alone files it
  }

  const live = { profile, session_id: chat.session_id }
  const refs = []

  for (const path of files) {
    const sent = await attachFile(live, path)

    if (!sent.attached) {
      throw new Error(sent.message || `Could not attach ${baseName(path)}`)
    }

    if (sent.ref_text) {
      refs.push(sent.ref_text)
    }
  }

  await host.request('prompt.submit', { ...live, text: [refs.join('\n'), text].filter(Boolean).join('\n\n') })
  await host.openSession(chat.stored_session_id)
  $filed.set(new Map($filed.get()).set(chat.stored_session_id, { id: project.id, name: project.name })) // Hermes lists it a little later
  refresh()
}

// Hermes loads the first of these it finds in a chat's folder, so that is the file to edit.
const INSTRUCTION_FILES = ['.hermes.md', 'HERMES.md', 'AGENTS.override.md', 'AGENTS.md', 'agents.md', 'CLAUDE.md', 'claude.md']

async function readInstructions(root) {
  const { entries = [] } = await readFolder(root)
  const present = new Set(entries.map(entry => entry.name))
  const name = INSTRUCTION_FILES.find(file => present.has(file))

  if (!name) {
    return { exists: false, name: 'AGENTS.md', text: '' }
  }

  const file = await readText(`${root}/${name}`)

  if (typeof file?.text !== 'string' || file.truncated || file.binary) {
    throw new Error(`${name} could not be read in full, so it was not opened for editing.`)
  }

  return { exists: true, name, text: file.text }
}

// ── Pages ────────────────────────────────────────────────────────────────────

const Icon = ({ name, size = 17 }) => jsx('span', { 'aria-hidden': true, className: 'ht-i', style: { height: size, mask: `${iconURL(name)} center / contain no-repeat`, width: size } })

const IconButton = ({ icon, label, size, ...props }) => jsx('button', { 'aria-label': label, className: 'ht-icon', title: label, type: 'button', ...props, children: jsx(Icon, { name: icon, size }) })

function PinButton({ className = 'ht-pin', project }) {
  const pinned = useValue($pins).includes(project.id)
  const label = `${pinned ? 'Unpin' : 'Pin'} ${project.name}`

  return jsx('button', { 'aria-label': label, 'aria-pressed': pinned, className, onClick: () => togglePin(project.id), title: pinned ? 'Unpin' : 'Pin', type: 'button', children: jsx(Icon, { name: pinned ? 'pinned' : 'pin' }) })
}

const Dim = ({ children }) => jsx('div', { className: 'ht-dim', style: { padding: '16px 0' }, children })

function useProjects() {
  const profile = useValue(host.state.profile) || 'default'
  const ready = useValue(host.state.gateway) === 'open'
  const list = useQuery({ enabled: ready, queryFn: () => listProjects(profile), queryKey: [ID, 'list', profile], refetchInterval: 15_000 })
  const tree = useQuery({ enabled: ready, queryFn: () => projectTree(profile), queryKey: [ID, 'tree', profile], refetchInterval: 30_000 })

  return { error: list.error, loading: list.isLoading || !ready, profile, projects: list.data ?? [], tree: new Map((tree.data ?? []).map(node => [node.id, node])) }
}

function ProjectForm({ onClose, project }) {
  const [name, setName] = useState(project?.name ?? '')
  const [description, setDescription] = useState(project?.description ?? '')
  const [folder, setFolder] = useState('')
  const [saving, setSaving] = useState(false)
  const [pickFolder, folderDialog] = useFolderPicker()
  const ready = name.trim() && (project || folder) && !saving

  const pick = async () => {
    const path = await pickFolder({ title: 'Choose the project folder' })

    if (path) {
      setFolder(path)
      setName(current => current || baseName(path))
    }
  }

  const save = async event => {
    event.preventDefault()

    if (!ready) {
      return
    }

    setSaving(true)

    try {
      const fields = { description: description.trim(), name: name.trim(), profile: profileNow() }

      if (project) {
        await host.request('projects.update', { ...fields, id: project.id })
      } else {
        const made = await host.request('projects.create', { ...fields, folders: [folder], primary_path: folder })
        openProject(made.project.id)
      }

      await refresh()
      onClose()
    } catch (error) {
      fail(error, project ? 'Could not save the project' : 'Could not create the project')
      setSaving(false)
    }
  }

  return jsxs(Dialog, {
    onOpenChange: open => !open && onClose(),
    open: true,
    children: [jsx(DialogContent, {
      className: folderDialog ? 'opacity-0' : undefined, // or it shows through the folder window
      children: jsxs('form', {
        className: 'ht-form',
        onSubmit: save,
        children: [
          jsxs(DialogHeader, {
            children: [
              jsx(DialogTitle, { children: project ? 'Edit project' : 'New project' }),
              jsx(DialogDescription, { children: project ? 'Rename it or change its description.' : 'Chats started in this folder are filed under the project.' })
            ]
          }),
          jsxs('label', { children: ['Name', jsx(Input, { autoFocus: true, onChange: e => setName(e.target.value), value: name })] }),
          jsxs('label', { children: ['Description', jsx(Textarea, { onChange: e => setDescription(e.target.value), rows: 3, value: description })] }),
          !project && jsxs('div', {
            className: 'ht-head',
            children: [
              jsx('span', { className: 'ht-title ht-dim', children: folder || 'No folder chosen' }),
              jsx(Button, { onClick: pick, type: 'button', variant: 'secondary', children: 'Choose folder' })
            ]
          }),
          jsxs(DialogFooter, {
            children: [
              jsx(Button, { onClick: onClose, type: 'button', variant: 'ghost', children: 'Cancel' }),
              jsx(Button, { disabled: !ready, type: 'submit', children: project ? 'Save' : 'Create project' })
            ]
          })
        ]
      })
    }, 'form'), folderDialog]
  })
}

function InstructionsDialog({ onClose, project }) {
  const root = rootOf(project)
  const [file, setFile] = useState(null)
  const [text, setText] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    let live = true

    readInstructions(root).then(
      found => live && (setFile(found), setText(found.text)),
      error => live && (fail(error, 'Could not open the instructions'), onClose())
    )

    return () => {
      live = false
    }
  }, [root])

  const save = async () => {
    setSaving(true)

    try {
      await saveText(`${root}/${file.name}`, text.endsWith('\n') || !text ? text : `${text}\n`)
      await refresh()
      onClose()
    } catch (error) {
      fail(error, 'Could not save the instructions')
      setSaving(false)
    }
  }

  return jsx(Dialog, {
    onOpenChange: open => !open && onClose(),
    open: true,
    children: jsxs(DialogContent, {
      children: [
        jsxs(DialogHeader, {
          children: [
            jsx(DialogTitle, { children: 'Project instructions' }),
            jsx(DialogDescription, { children: `Read at the start of every new chat in this project. Saved as ${file?.name ?? 'AGENTS.md'} in the project folder.` })
          ]
        }),
        jsx(Textarea, { disabled: !file, onChange: e => setText(e.target.value), rows: 14, value: text }),
        jsxs(DialogFooter, {
          children: [
            jsx(Button, { onClick: onClose, variant: 'ghost', children: 'Cancel' }),
            jsx(Button, { disabled: !file || saving || text === file.text, onClick: save, children: 'Save' })
          ]
        })
      ]
    })
  })
}

const NoteIcon = ({ size }) => jsx(Icon, { name: 'notes', size })

// ── Notes ────────────────────────────────────────────────────────────────────
// One plain-text notepad per project, and a general one for chats outside any project. They are files on the
// Hermes server, so every device connected to it shows the same notes. Nothing here adds them to a chat.

const notesFile = project => `~/.hermes/notepad${project && `-${project.replace(/[^\w-]/g, '_')}`}.md`
const NOTES_PANE = `${ID}:notes`
const NOTES_SAVE = 500
const NOTES_CHECK = 5_000
const pads = new Map() // one per server and project, so switching can't carry notes from one to another
const $notesFor = atom(null) // whose notes go with what is on screen: a project id, '' for the general ones, null while finding out
const $notesOpen = atom(false) // the side pane
let toggleNotes = () => {}

/** `base` is what the server last held as far as this window knows (null: not read yet). Text that differs from it is unsaved. */
function makePad(connectionId, project) {
  const file = notesFile(project)
  const draftKey = `notes:${connectionId ?? ''}${project && `:${project}`}`
  const draft = store.get(draftKey, null) // typed earlier and never confirmed as saved
  const $pad = atom({ base: draft?.base ?? null, problem: false, text: draft?.text ?? '', theirs: null })
  let running = null
  let timer = null

  const call = (path, body) => window.hermesDesktop.api({ body, connectionId, method: body ? 'POST' : 'GET', path })
  const unsaved = () => $pad.get().base !== null && $pad.get().text !== $pad.get().base

  const set = patch => {
    const now = $pad.get()

    if (Object.keys(patch).some(key => patch[key] !== now[key])) {
      $pad.set({ ...now, ...patch })
    }
  }

  const read = async () => {
    try {
      const found = await call(`/api/fs/read-text?full=1&path=${encodeURIComponent(file)}`)

      if (typeof found?.text !== 'string' || found.truncated || found.binary) {
        throw new Error('The notes file could not be read in full.')
      }

      return found.text
    } catch (error) {
      if (/\b404\b/.test(String(error?.message ?? error))) {
        return '' // nothing written yet
      }

      throw error
    }
  }

  const check = async () => {
    const now = await read()
    const { base, text, theirs } = $pad.get() // after the wait: typing may have gone on

    if (theirs !== null) {
      return set({ theirs: now })
    }

    if (!unsaved()) {
      return set({ base: now, text: now })
    }

    if (now !== base && now !== text) {
      return set({ theirs: now }) // changed on another device since: ask, never overwrite
    }

    if (now !== text) {
      await call('/api/fs/write-text', { content: text, path: file })
    }

    set({ base: text })
    keepDraft()
  }

  const keepDraft = () => {
    if (unsaved()) {
      store.set(draftKey, { base: $pad.get().base, text: $pad.get().text })
    } else {
      store.remove(draftKey)
    }
  }

  const later = wait => {
    clearTimeout(timer)
    timer = setTimeout(() => {
      keepDraft()
      void sync()
    }, wait)
  }

  /** Read, then save if there is something to save. One at a time, so an old read can't undo a newer save. */
  const sync = () => (running ??= check()
    .then(
      () => set({ problem: false }),
      error => {
        console.warn(`[${ID}] notes`, error)
        set({ problem: true })
      }
    )
    .finally(() => {
      running = null

      if (unsaved() && $pad.get().theirs === null) {
        later($pad.get().problem ? NOTES_CHECK : NOTES_SAVE)
      }
    }))

  const flush = () => {
    if (unsaved()) {
      keepDraft()
      void sync()
    }
  }

  return {
    $pad,
    edit: text => {
      set({ text })
      later(NOTES_SAVE)
    },
    flush,
    settle: both => {
      const { text, theirs } = $pad.get()

      set({ base: theirs, text: both ? `${theirs.trimEnd()}\n\n--- Also written on this device ---\n\n${text}` : theirs, theirs: null })
      keepDraft()
      flush()
    },
    stop: () => {
      flush()
      clearTimeout(timer)
    },
    watch: () => {
      const look = () => !document.hidden && void sync()
      const poll = setInterval(look, NOTES_CHECK)

      look()
      window.addEventListener('focus', look)

      return () => {
        clearInterval(poll)
        window.removeEventListener('focus', look)
        flush()
      }
    }
  }
}

function padFor(connectionId, project) {
  const key = JSON.stringify([connectionId, project])

  if (!pads.has(key)) {
    pads.set(key, makePad(connectionId, project))
  }

  return pads.get(key)
}

const projectOfFolder = async (cwd, profile) => (cwd && (await host.request('projects.for_cwd', { cwd, profile })).project?.id) || ''

/** The rule Hermes files chats by: the project a chat was put in, else the one that owns its folder. An empty project_id means it was taken out of all of them. */
async function projectOfChat(chat, profile) {
  const { cwd, git_repo_root: repo, project_id: chosen } = await server(`/api/sessions/${encodeURIComponent(chat)}`)

  if (chosen === '' || (chosen && (await listProjects(profile)).some(project => project.id === chosen && !project.archived))) {
    return chosen
  }

  return projectOfFolder(cwd || repo, profile)
}

/** Keep $notesFor on the project of the page, chat or new chat in front. Not known yet gives null: better a moment of nothing than typing into the wrong notes. */
function followProject(ctx) {
  const places = new Map() // chat, or folder of a new chat -> its project when last asked
  let queued = false
  let turn = 0

  const look = async () => {
    const mine = ++turn
    const show = id => mine === turn && $notesFor.set(id)
    const page = window.location.hash.match(/^#\/projects\?(.*)$/)?.[1]
    const open = page && new URLSearchParams(page).get('project')

    if (open) {
      return show(open)
    }

    const chat = host.state.focusedStoredSessionId.get()
    const cwd = host.state.cwd.get()
    const profile = profileNow()
    const key = JSON.stringify([host.state.connectionId.get(), profile, chat ? { chat } : { cwd }])

    show(places.get(key) ?? $filed.get().get(chat)?.id ?? null)
    places.set(key, await (chat ? projectOfChat(chat, profile) : projectOfFolder(cwd, profile)))
    show(places.get(key))
  }

  const follow = () => void look().catch(error => console.warn(`[${ID}] notes`, error))

  for (const state of [$open, host.state.connectionId, host.state.cwd, host.state.focusedStoredSessionId, host.state.gateway, host.state.profile]) {
    ctx.onDispose(state.subscribe(follow))
  }

  ctx.addEventListener(window, 'hashchange', follow)
  ctx.addEventListener(window, 'popstate', follow)
  ctx.setInterval(() => $notesFor.get() === null && follow(), NOTES_CHECK)
  ctx.onEvent('projects.changed', follow)
  // A chat may have been moved. This comes often while one is answering, so ask once a second at most.
  ctx.onEvent('sessions.changed', () => {
    if ($notesOpen.get() && !queued) {
      queued = true
      ctx.setTimeout(() => {
        queued = false
        follow()
      }, 1_000)
    }
  })
}

function Notes({ name, project }) {
  const pad = padFor(useValue(host.state.connectionId), project)
  const { base, problem, text, theirs } = useValue(pad.$pad)

  useEffect(() => pad.watch(), [pad])

  const status = base === null
    ? problem ? "Hermes can't be reached. Trying again…" : 'Loading…'
    : text === base
      ? problem ? "Hermes can't be reached. These may be out of date." : text && 'Saved'
      : problem ? "Not saved yet: Hermes can't be reached. Kept on this device until it can." : 'Saving…'

  return jsxs('div', {
    className: 'ht-notes',
    children: [
      jsx('textarea', {
        'aria-label': 'Notes',
        'data-emoji-shortcodes': '',
        disabled: base === null,
        onBlur: pad.flush,
        onChange: event => pad.edit(event.target.value),
        placeholder: project ? `Notes to yourself${name ? ` about ${name}` : ''}.` : 'Notes to yourself, for chats outside a project.',
        value: text
      }),
      theirs === null
        ? jsx('div', { className: 'ht-dim', role: 'status', children: status })
        : jsxs('div', {
            role: 'alert',
            children: [
              'These notes were also changed somewhere else.',
              jsxs('div', {
                className: 'ht-notes-pick',
                children: [
                  jsx(Button, { onClick: () => pad.settle(true), size: 'sm', type: 'button', children: 'Keep both' }),
                  jsx(Button, { onClick: () => pad.settle(false), size: 'sm', type: 'button', variant: 'secondary', children: 'Use the other one' })
                ]
              })
            ]
          })
    ]
  })
}

function NotesPane() {
  const project = useValue($notesFor)
  const online = useValue(host.state.gateway) === 'open'
  const name = useProjects().projects.find(item => item.id === project)?.name

  return jsxs('div', {
    className: 'ht-notes-pane',
    children: [
      jsxs('div', {
        className: 'ht-head',
        children: [
          jsxs('span', { className: 'ht-notes-title', title: name, children: ['Notes', jsx('span', { className: 'ht-dim', children: project === '' ? 'General' : name })] }),
          jsx(IconButton, { icon: 'close', label: 'Close notes', onClick: () => toggleNotes(), size: 16 })
        ]
      }),
      project === null
        ? jsx('div', { className: 'ht-dim', role: 'status', children: online ? 'Loading…' : "Hermes can't be reached. Trying again…" })
        : jsx(Notes, { name, project }, project)
    ]
  })
}

/** On a project page: its notepad, unless the side pane is already showing it. */
function NotesRow({ project }) {
  const infront = useValue($notesFor) === project.id // not so for a project tab behind something else
  const inPane = useValue($notesOpen) && infront

  return jsxs('div', {
    children: [
      jsxs('div', {
        className: 'ht-row',
        children: [
          jsx(NoteIcon, {}),
          jsx('span', { className: 'ht-title', children: 'Notes' }),
          infront && jsx('button', { className: 'ht-link', onClick: () => toggleNotes(), title: inPane ? 'Close the side pane' : "Keep these notes open beside this project's chats", type: 'button', children: inPane ? 'Close pane' : 'Open in pane' })
        ]
      }),
      !inPane && jsx(Notes, { name: project.name, project: project.id }, project.id)
    ]
  })
}

/** The side pane, its title bar button, shortcut and command. In a narrow window the notes take the whole view instead. */
function installNotes(ctx) {
  const isNarrow = () => host.state.viewport.get().narrow
  let narrow = isNarrow()
  let drop = null

  // When Hermes closes a plugin's only pane (✕, Ctrl+W) it switches the whole plugin off. So the pane is
  // registered only while it is open, and `uncloseable` leaves closing it to our own button.
  const dock = () => ctx.register({
    area: PANES_AREA,
    data: { dock: { pane: 'workspace', pos: 'right' }, headerVeto: true, minWidth: '220px', placement: 'main', uncloseable: true, width: '300px' },
    id: 'notes',
    render: () => jsx(NotesPane, {}),
    title: 'Notes'
  })

  const cover = () => host.openWorkspace(NOTES_PANE, {
    headerVeto: true,
    onClose: () => {
      if (drop) {
        drop = null
        remember(false)
      }
    },
    render: () => jsx(NotesPane, {}),
    title: 'Notes'
  })

  const show = open => {
    const close = drop

    drop = null // first: closing the full view reports back to onClose
    close?.()
    drop = open ? (narrow ? cover() : dock()) : null
    $notesOpen.set(open)
  }

  const remember = open => {
    ctx.storage.set('notesOpen', open)
    $notesOpen.set(open)
  }

  toggleNotes = () => {
    show(!drop)
    remember(Boolean(drop))

    if (drop && !narrow) {
      host.revealPane(NOTES_PANE)
    }
  }

  // Made narrow, the chat keeps the window; made wide again, notes that were open come back beside it.
  ctx.onDispose(host.state.viewport.subscribe(() => {
    if (isNarrow() !== narrow) {
      narrow = isNarrow()
      show(!narrow && ctx.storage.get('notesOpen', false))
    }
  }))
  ctx.onDispose(() => show(false))

  followProject(ctx)

  let dropButton = () => {}
  ctx.onDispose($notesOpen.subscribe(active => {
    dropButton()
    dropButton = ctx.register({ area: 'titleBar.tools.right', data: { active, icon: jsx(NoteIcon, { size: 15 }), id: `${ID}-notes`, label: 'Notes', onSelect: () => toggleNotes() }, id: 'notes-button' })
  }))

  ctx.registerMany([
    { area: PALETTE_AREA, data: { id: `${ID}.notes`, keywords: ['notes', 'notepad', 'scratchpad'], label: 'Notes', run: () => toggleNotes() }, id: 'open-notes' },
    { area: KEYBINDS_AREA, data: { category: 'Hermthropic', defaults: ['mod+shift+e'], id: `${ID}.notes`, label: 'Show or hide notes', run: () => toggleNotes() }, id: 'notes-key' }
  ])

  ctx.addEventListener(window, 'pagehide', () => pads.forEach(pad => pad.flush()))
  ctx.onDispose(() => {
    pads.forEach(pad => pad.stop())
    pads.clear()
  })

  if (!narrow && ctx.storage.get('notesOpen', false)) {
    show(true)
  }
}

const NO_CHOICE = { effort: '', model: '', provider: '' }

/** Hermes' own model menu, holding a choice for the chat about to start instead of changing a live one. */
function ModelPicker({ choice, onChange }) {
  const profile = useValue(host.state.profile) || 'default'
  const [open, setOpen] = useState(false)
  const options = useQuery({ queryFn: () => host.request('model.options', { profile }), queryKey: [ID, 'model', profile], staleTime: 60_000 })
  const model = choice.model || options.data?.model || ''

  const controller = {
    allowSpeed: false,
    applyPreset: (preset, row) => onChange({ effort: preset.effort ?? '', model: row.model, provider: row.provider }),
    current: { ...choice, fast: false, model, provider: choice.provider || options.data?.provider || '' },
    presetFor: () => ({}),
    select: (name, provider) => onChange({ ...choice, model: name, provider }),
    setOptions: (patch, row) => patch.effort !== undefined && onChange({ effort: patch.effort, model: row.model, provider: row.provider })
  }

  return jsxs(DropdownMenu, {
    onOpenChange: setOpen,
    open,
    children: [
      jsx(DropdownMenuTrigger, {
        asChild: true,
        children: jsxs('button', {
          'aria-label': 'Model for this chat',
          type: 'button',
          children: [
            jsx('span', { className: 'ht-title', children: baseName(model) || 'Default model' }),
            choice.effort && jsx('span', { className: 'ht-dim', style: { textTransform: 'capitalize' }, children: choice.effort }),
            jsx(Icon, { name: 'chevron', size: 14 })
          ]
        })
      }),
      jsx(DropdownMenuContent, {
        align: 'end',
        className: 'w-72 p-0',
        children: jsx(ModelMenuCloseContext.Provider, { value: () => setOpen(false), children: jsx(ModelCatalogMenu, { controller, profile }) })
      })
    ]
  })
}

function ProjectComposer({ project }) {
  const profile = useValue(host.state.profile) || 'default'
  const connectionId = useValue(host.state.connectionId)
  const box = useRef(null)
  const [text, setText] = useState('')
  const [files, setFiles] = useState([])
  const [choice, setChoice] = useState(NO_CHOICE)
  const [sending, setSending] = useState(false)
  const [pickFolder, folderDialog] = useFolderPicker()
  const ready = Boolean(text.trim() || files.length) && !sending

  const mic = useSurfaceDictation({
    focusInput: () => box.current?.focus(),
    onTranscript: words => setText(current => (current.trim() ? `${current.trimEnd()} ${words}` : words)),
    owner: { connectionId, profile }
  })
  const recording = mic.status === 'recording'

  const attach = async () => {
    const picked = await window.hermesDesktop.selectPaths({ defaultPath: isHere() ? rootOf(project) : undefined, multiple: true, title: 'Attach files' })

    setFiles(current => [...new Set([...current, ...(picked ?? [])])])
  }

  const addFolder = async () => {
    try {
      const path = await pickFolder({ title: `Add a folder to ${project.name}` })

      if (path) {
        await host.request('projects.add_folder', { id: project.id, path, profile })
        await refresh()
        host.notify({ kind: 'success', message: `Added ${baseName(path)} to ${project.name}` })
      }
    } catch (error) {
      fail(error, 'Could not add the folder')
    }
  }

  const send = async () => {
    if (!ready) {
      return
    }

    setSending(true)

    try {
      await startChat(project, { choice, files, text: text.trim() })
      setText('')
      setFiles([])
    } catch (error) {
      fail(error, 'Could not start the chat')
    } finally {
      setSending(false)
    }
  }

  return jsxs('div', {
    children: [
      jsxs('div', {
        className: 'ht-box',
        children: [
          files.length > 0 && jsx('div', {
            className: 'ht-chips',
            children: files.map(path =>
              jsxs('span', {
                className: 'ht-chip',
                title: path,
                children: [
                  jsx('span', { className: 'ht-title', children: baseName(path) }),
                  jsx('button', { 'aria-label': `Remove ${baseName(path)}`, className: 'ht-link', onClick: () => setFiles(files.filter(file => file !== path)), type: 'button', children: jsx(Icon, { name: 'close', size: 16 }) })
                ]
              }, path)
            )
          }),
          jsx('textarea', {
            'aria-label': `New session in ${project.name}`,
            'data-emoji-shortcodes': '',
            onChange: e => setText(e.target.value),
            onKeyDown: event => {
              if (event.key === 'Enter' && !event.shiftKey && !isImeComposing(event)) {
                event.preventDefault()
                void send()
              }
            },
            placeholder: `New session in ${project.name}`,
            ref: box,
            value: text
          }),
          jsxs('div', {
            className: 'ht-boxfoot',
            children: [
              jsx(IconButton, { icon: 'add', label: 'Attach files', onClick: attach }),
              jsx('span', {
                className: 'ht-title ht-dim',
                role: 'status',
                children: recording ? mic.activity.partial || `Listening… ${Math.floor(mic.activity.elapsedSeconds)}s` : mic.status === 'transcribing' ? 'Writing it down…' : ''
              }),
              recording && jsx(IconButton, { icon: 'close', label: 'Cancel dictation', onClick: mic.cancel }),
              jsx(IconButton, { disabled: mic.status === 'transcribing', icon: recording ? 'stop' : 'mic', label: recording ? 'Stop dictation' : 'Dictate', onClick: mic.dictate }),
              ready && jsx('button', { 'aria-label': 'Send', className: 'ht-send', onClick: send, type: 'button', children: jsx(Icon, { name: 'send' }) })
            ]
          })
        ]
      }),
      jsxs('div', {
        className: 'ht-under',
        children: [
          jsxs('button', { onClick: addFolder, title: (project.folders ?? []).map(folder => folder.path).join('\n'), type: 'button', children: ['Add folder', jsx(Icon, { name: 'chevron', size: 14 })] }),
          jsx(ModelPicker, { choice, onChange: setChoice })
        ]
      }),
      folderDialog
    ]
  })
}

function ProjectDetail({ id, tab }) {
  const { error, loading, profile, projects } = useProjects()
  const project = projects.find(item => item.id === id)
  const root = rootOf(project)
  const [dialog, setDialog] = useState(null)
  const [shown, setShown] = useState(PAGE)
  const chats = useQuery({ enabled: Boolean(project), queryFn: () => projectChats(profile, id), queryKey: [ID, 'chats', profile, id], refetchInterval: 15_000 })
  const instructions = useQuery({ enabled: Boolean(root), queryFn: () => readInstructions(root), queryKey: [ID, 'instructions', root], retry: false })

  if (!project) {
    return jsx('div', { className: 'ht-page', children: jsx('div', { className: 'ht-wrap', children: jsx(Dim, { children: loading ? 'Loading…' : error ? 'Projects could not be loaded.' : 'This project no longer exists.' }) }) })
  }

  const rows = chats.data ?? []

  const archive = async () => {
    try {
      await host.request('projects.archive', { id, profile })
      await refresh()
      openProject(null)
    } catch (reason) {
      fail(reason, 'Could not archive the project')
    }
  }

  return jsxs('div', {
    className: 'ht-page',
    children: [
      jsxs('div', {
        className: 'ht-bar',
        children: [
          !tab && jsx('button', { className: 'ht-link', onClick: () => openProject(null), type: 'button', children: 'Projects' }),
          !tab && jsx('span', { className: 'ht-dim', children: '/' }),
          jsx('span', { children: project.name }),
          jsxs(DropdownMenu, {
            children: [
              jsx(DropdownMenuTrigger, { asChild: true, children: jsx('button', { 'aria-label': 'Project options', className: 'ht-icon', style: { marginLeft: -6 }, type: 'button', children: jsx(Icon, { name: 'more' }) }) }),
              jsxs(DropdownMenuContent, {
                align: 'start',
                children: [
                  jsx(DropdownMenuItem, { onSelect: () => setDialog('edit'), children: 'Edit details' }),
                  !tab && jsx(DropdownMenuItem, { onSelect: () => openProjectTab(project), children: 'Open in its own tab' }),
                  jsx(DropdownMenuSeparator, {}),
                  jsx(DropdownMenuItem, { onSelect: archive, children: 'Archive project' })
                ]
              })
            ]
          }),
          jsx('span', { style: { flex: 1 } }),
          jsx(PinButton, { className: 'ht-icon', project })
        ]
      }),
      jsx('div', {
        className: 'ht-scroll',
        children: jsxs('div', {
          className: 'ht-wrap',
          children: [
            jsx('h1', { className: 'ht-h1', children: project.name }),
            project.description && jsx('div', { className: 'ht-dim', style: { marginTop: 7 }, children: project.description }),
            jsxs('div', {
              className: 'ht-cols',
              children: [
                jsxs('div', {
                  children: [
                    jsx(ProjectComposer, { project }),
                    jsx('div', { className: 'ht-label', children: 'Recents' }),
                    chats.isLoading && jsx(Dim, { children: 'Loading…' }),
                    chats.error && jsx(Dim, { children: 'These chats could not be loaded.' }),
                    chats.data && !rows.length && jsx(Dim, { children: 'No chats yet. Start one above, or right-click any chat and choose Move to project.' }),
                    rows.slice(0, shown).map(chat =>
                      jsxs('button', {
                        className: 'ht-row',
                        onClick: () => host.openSession(chat.id, { profile: chat.profile ?? profile }).catch(reason => fail(reason, 'Could not open the chat')),
                        type: 'button',
                        children: [
                          chat.unread && jsx('span', { 'aria-label': 'Unread', className: 'ht-dot', role: 'status' }),
                          jsx('span', { className: 'ht-title', children: chat.title || chat.preview || 'Untitled' }),
                          jsx('span', { className: 'ht-dim', children: shortDate(chatTime(chat)) })
                        ]
                      }, chat.id)
                    ),
                    rows.length > shown && jsx('button', { className: 'ht-link ht-dim', onClick: () => setShown(shown + PAGE), style: { marginTop: 16 }, type: 'button', children: 'Show more' })
                  ]
                }),
                jsxs('div', {
                  className: 'ht-side',
                  children: [
                    jsxs('div', {
                      className: 'ht-row',
                      children: [
                        jsx(Icon, { name: 'instructions' }),
                        jsx('span', { className: 'ht-title', children: 'Instructions' }),
                        jsx('button', { 'aria-label': 'Edit instructions', className: 'ht-link', disabled: !root, onClick: () => setDialog('instructions'), type: 'button', children: instructions.data?.exists ? 'Edit' : 'Add' })
                      ]
                    }),
                    jsxs('div', {
                      className: 'ht-row',
                      children: [
                        jsx(Icon, { name: 'files' }),
                        jsx('span', { className: 'ht-title', title: root, children: 'Files' }),
                        jsx('button', { 'aria-label': 'Open project folder', className: 'ht-link', disabled: !root, onClick: () => isHere() ? window.hermesDesktop.openDir(root) : setDialog('files'), type: 'button', children: 'Open' })
                      ]
                    }),
                    jsx(NotesRow, { project })
                  ]
                })
              ]
            })
          ]
        })
      }),
      dialog === 'edit' && jsx(ProjectForm, { onClose: () => setDialog(null), project }),
      dialog === 'instructions' && jsx(InstructionsDialog, { onClose: () => setDialog(null), project }),
      dialog === 'files' && jsx(FolderDialog, { onClose: () => setDialog(null), root, title: 'Files' })
    ]
  })
}

const SORTS = { created: 'Date created', name: 'Name', updated: 'Last updated' }

function ProjectIndex() {
  const { error, loading, profile, projects, tree } = useProjects()
  const [query, setQuery] = useState(null) // null: search closed
  const [sort, setSort] = useState(() => store.get('sort', 'updated'))
  const [creating, setCreating] = useState(false)
  const [archived, setArchived] = useState(false)
  const active = project => tree.get(project.id)?.lastActive || project.created_at
  const needle = (query ?? '').trim().toLowerCase()
  const hidden = projects.filter(project => project.archived).length
  const order = { created: (a, b) => b.created_at - a.created_at, name: (a, b) => a.name.localeCompare(b.name), updated: (a, b) => active(b) - active(a) }

  const rows = projects
    .filter(project => Boolean(project.archived) === archived)
    .filter(project => !needle || `${project.name} ${project.description ?? ''}`.toLowerCase().includes(needle))
    .sort(order[sort])

  const pickSort = next => {
    setSort(next)
    store.set('sort', next)
  }

  const restore = async project => {
    try {
      await host.request('projects.archive', { id: project.id, profile, restore: true })
      await refresh()
      setArchived(false)
    } catch (reason) {
      fail(reason, 'Could not restore the project')
    }
  }

  return jsxs('div', {
    className: 'ht-page',
    children: [
      jsx('div', {
        className: 'ht-scroll',
        children: jsxs('div', {
          className: 'ht-wrap ht-list',
          children: [
            jsxs('div', {
              className: 'ht-head',
              children: [
                jsx('h1', { className: 'ht-h1', children: archived ? 'Archived projects' : 'Projects' }),
                jsxs('div', {
                  className: 'ht-tools',
                  children: [
                    jsx(IconButton, { 'aria-expanded': query !== null, icon: 'search', label: 'Search projects', onClick: () => setQuery(query === null ? '' : null) }),
                    jsxs(DropdownMenu, {
                      children: [
                        jsx(DropdownMenuTrigger, { asChild: true, children: jsx('button', { 'aria-label': 'Sort projects', className: 'ht-icon', type: 'button', children: jsx(Icon, { name: 'sort' }) }) }),
                        jsx(DropdownMenuContent, {
                          align: 'end',
                          children: ['updated', 'created', 'name'].map(key =>
                            jsxs(DropdownMenuItem, { onSelect: () => pickSort(key), children: [jsx('span', { style: { flex: 1 }, children: SORTS[key] }), sort === key && jsx(Icon, { name: 'check', size: 16 })] }, key)
                          )
                        })
                      ]
                    }),
                    jsx('button', { className: 'ht-btn', onClick: () => setCreating(true), type: 'button', children: 'New project' })
                  ]
                })
              ]
            }),
            query !== null && jsxs('label', {
              className: 'ht-search',
              style: { margin: '-28px 0 20px' },
              children: [
                jsx(Icon, { name: 'search' }),
                jsx('input', { 'aria-label': 'Search projects', autoFocus: true, onChange: e => setQuery(e.target.value), onKeyDown: e => e.key === 'Escape' && setQuery(null), placeholder: 'Search projects', value: query })
              ]
            }),
            loading && jsx(Dim, { children: 'Loading…' }),
            error && jsx(Dim, { children: 'Projects could not be loaded.' }),
            !loading && !error && !rows.length && jsx(Dim, { children: needle ? 'No projects match.' : 'No projects yet.' }),
            jsx('div', {
              className: 'ht-grid',
              children: rows.map(project =>
                jsxs('div', {
                  className: 'ht-card',
                  children: [
                    jsx('span', { className: 'ht-tile', children: jsx(Icon, { name: 'projects' }) }),
                    jsxs('button', {
                      className: 'ht-open',
                      ...(archived ? { onClick: () => restore(project) } : openOnClick(project)),
                      title: project.description || undefined,
                      type: 'button',
                      children: [
                        jsx('span', { className: 'ht-title', children: project.name }),
                        jsx('small', { children: archived ? 'Click to restore' : shortDate(active(project)) })
                      ]
                    }),
                    !archived && jsx(PinButton, { project })
                  ]
                }, project.id)
              )
            }),
            (hidden > 0 || archived) && jsx('button', { className: 'ht-link ht-dim', onClick: () => setArchived(!archived), style: { marginTop: 20 }, type: 'button', children: archived ? 'Back to projects' : `Archived (${hidden})` })
          ]
        })
      }),
      creating && jsx(ProjectForm, { onClose: () => setCreating(false) })
    ]
  })
}

function ProjectsPage() {
  const id = useValue($open)

  useEffect(syncFromHash, [])

  return id ? jsx(ProjectDetail, { id }, id) : jsx(ProjectIndex, {})
}

// ── Sidebar ──────────────────────────────────────────────────────────────────

const nav = id => `${ID}:${id}`

// These rows come first. Every other row, from Hermes or any plugin, lands after More and folds under it.
const ROWS = ['new-session', nav('search'), nav('projects'), 'artifacts', 'cron', 'inbox', 'capabilities', nav('more')]

const FiledMark = ({ sessionId }) => (useValue($filed).has(sessionId) ? jsx('span', { 'data-ht-filed': '', hidden: true }) : null)

function SettingsPage() {
  const name = useValue($name)

  return jsx(ListRow, {
    action: jsx(Input, { 'aria-label': 'Your name', onChange: e => ($name.set(e.target.value), store.set('name', e.target.value.trim())), placeholder: 'Leave empty for none', value: name }),
    description: 'Shown in the greeting on a new chat.',
    title: 'Your name'
  })
}

function greeting(name) {
  const now = new Date()
  const hour = now.getHours()
  const holidays = now.getMonth() === 11 && now.getDate() >= 24
  const words = holidays ? 'Happy holidays' : hour < 5 ? 'Up late' : hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening'

  return name ? `${words}, ${name}` : words
}

export default {
  id: ID,
  name: 'Hermthropic',
  version: VERSION,
  description: 'A calm, Claude-inspired look and layout for Hermes: flat palette, serif replies, a short sidebar, and a Projects page with a page for each project. Unofficial.',
  register(ctx) {
    store = ctx.storage
    $pins.set(store.get('pins', []))
    $name.set(store.get('name', ''))

    const style = document.createElement('style')
    style.textContent = PAGE_CSS()
    document.head.appendChild(style)
    ctx.onDispose(() => style.remove())

    // Pages
    ctx.register({ area: ROUTES_AREA, data: { path: PROJECTS_PATH }, id: 'projects-page', render: () => jsx(ProjectsPage, {}), title: 'Projects' })
    ctx.addEventListener(window, 'hashchange', syncFromHash)
    ctx.addEventListener(window, 'popstate', syncFromHash)
    syncFromHash()

    ctx.registerSettingsPage?.({ icon: 'paintcan', id: 'settings', render: () => jsx(SettingsPage, {}), title: 'Hermthropic' })

    // Theme and nav rows. Search and More only make sense in the classic sidebar.
    let extras = () => {}
    ctx.register({ area: SIDEBAR_NAV_AREA, data: { codicon: 'archive', label: 'Projects', path: PROJECTS_PATH }, id: 'projects' })
    const applyLayout = () => {
      extras()
      ctx.register({ area: THEMES_AREA, data: theme(), id: ID })
      extras = isClassic()
        ? ctx.registerMany([
            { area: SIDEBAR_NAV_AREA, data: { codicon: 'search', label: 'Search', path: '/hermthropic-search' }, id: 'search' },
            { area: SIDEBAR_NAV_AREA, data: { codicon: 'ellipsis', label: 'More', path: '/hermthropic-more' }, id: 'more' },
            { area: SIDEBAR_NAV_PREFS_AREA, data: { order: ROWS }, id: 'nav' }
          ])
        : () => {}
    }
    applyLayout()
    const layoutWatch = new MutationObserver(applyLayout)
    layoutWatch.observe(document.documentElement, { attributeFilter: ['data-shell'] })
    ctx.onDispose(() => layoutWatch.disconnect())

    let more = ctx.storage.get('moreOpen', false)
    const applyMore = () => document.documentElement.toggleAttribute('data-ht-less', !more)
    applyMore()
    ctx.onDispose(() => document.documentElement.removeAttribute('data-ht-less'))

    // Search and More are actions, not pages: take the click before the router sees a path.
    ctx.addEventListener(document, 'click', event => {
      const row = event.target instanceof Element ? event.target.closest("[data-sidebar='menu-button']") : null
      const id = row?.querySelector('[data-tour]')?.dataset.tour

      if (id === `sidebar-nav-${nav('projects')}`) {
        $open.set(null)
      } else if (id === `sidebar-nav-${nav('search')}` || id === `sidebar-nav-${nav('more')}`) {
        event.preventDefault()
        event.stopPropagation()

        if (id.endsWith('search')) {
          ctx.runAction('nav.commandPalette')
        } else {
          more = !more
          ctx.storage.set('moreOpen', more)
          applyMore()
        }
      }
    }, true)

    // Filing: mark sidebar rows whose chat belongs to a project
    ctx.register({ area: SESSION_ROW_AREAS.leading, data: { render: FiledMark }, id: 'filed' })
    const sync = () => host.state.gateway.get() === 'open' && syncFiled().catch(error => console.warn(`[${ID}] project sync failed`, error))
    ctx.onDispose(host.state.gateway.subscribe(sync))
    ctx.setInterval(sync, 30_000)
    ctx.onEvent('projects.changed', sync)

    // "Project / Chat" in the header. The project half is painted by CSS, so its click is matched by width.
    const root = document.documentElement
    let crumb = null
    let crumbWidth = 0
    const setCrumb = () => {
      crumb = $filed.get().get(decodeURIComponent(window.location.hash.slice(2).split('?')[0])) ?? null
      root.toggleAttribute('data-ht-crumb', Boolean(crumb))

      if (crumb) {
        const pen = document.createElement('canvas').getContext('2d')
        pen.font = `14px ${SANS}`
        crumbWidth = pen.measureText(crumb.name).width
        root.style.setProperty('--ht-crumb', JSON.stringify(`${crumb.name}  /  `))
      }
    }
    ctx.onDispose($filed.subscribe(setCrumb))
    ctx.onDispose(host.state.focusedStoredSessionId.subscribe(setCrumb))
    ctx.addEventListener(window, 'hashchange', setCrumb)
    ctx.addEventListener(window, 'popstate', setCrumb)
    ctx.addEventListener(document, 'click', event => {
      const label = crumb && isClassic() && event.target instanceof Element && event.target.closest("[data-pane-tab-id='workspace'][data-active='true'] [data-slot='pane-tab-label']")

      if (label && event.clientX < label.getBoundingClientRect().left + parseFloat(getComputedStyle(label).paddingLeft) + crumbWidth) {
        event.preventDefault()
        event.stopPropagation()
        openProject(crumb.id)
      }
    }, true)
    ctx.onDispose(() => root.removeAttribute('data-ht-crumb'))

    // Greeting
    const greet = () => document.documentElement.style.setProperty('--ht-greeting', JSON.stringify(greeting($name.get().trim())))
    ctx.onDispose($name.subscribe(greet))
    ctx.setInterval(greet, 60_000)
    ctx.onDispose(() => document.documentElement.style.removeProperty('--ht-greeting'))
    ctx.onDispose(host.state.focusedStoredSessionId.subscribe(id => document.documentElement.toggleAttribute('data-ht-home', !id)))
    ctx.onDispose(() => document.documentElement.removeAttribute('data-ht-home'))

    ctx.registerMany([
      { area: PALETTE_AREA, data: { id: `${ID}.projects`, keywords: ['projects', 'folders'], label: 'Projects', run: () => openProject(null) }, id: 'open-projects' },
      { area: PALETTE_AREA, data: { id: `${ID}.apply`, keywords: ['theme', 'appearance'], label: 'Theme: Hermthropic', run: () => requestTheme(ID) }, id: 'apply' }
    ])

    installNotes(ctx)

    if (!ctx.storage.get('installed', false)) {
      ctx.storage.set('installed', true)
      requestTheme(ID)
    }

    console.log(`[${ID}] register ok v${VERSION}`)
  }
}

// ── Embedded font (generated by tools/embed-fonts.mjs) ───────────────────────
const FONT_CSS = `@font-face { font-family: 'Hermthropic Serif'; font-style: normal; font-weight: 200 900; size-adjust: 107%; src: url(data:font/woff2;base64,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) format('woff2'); }
@font-face { font-family: 'Hermthropic Serif'; font-style: italic; font-weight: 200 900; size-adjust: 107%; src: url(data:font/woff2;base64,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) format('woff2'); }`
