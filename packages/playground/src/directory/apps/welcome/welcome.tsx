import type { ReactElement } from 'react'
import type { ProcessComponentProps } from '../../../contexts/process/types'
import type { WelcomeItem, WelcomeTopicId } from './welcome-content'
import {
  Button,
  Checkbox,
  ListBox,
  ListBoxItem,
  ScrollArea,
  WindowStatusBar,
  WindowStatusBarField,
} from '@murasaki-io/react98'
import { useState, useSyncExternalStore } from 'react'
import { useProcessActions } from '../../../contexts/process/hooks'
import { assetPath } from '../../../lib/asset-path'
import { STARTUP_ARTWORK_DATA_URL } from '../../../lib/startup-artwork-data'
import { setShowWelcomeOnStartup, shouldShowWelcomeOnStartup, subscribeShowWelcomeOnStartup } from '../../../lib/welcome-preferences'
import { getWelcomeTopic, NPM_PACKAGE_URL, REPOSITORY_URL, WELCOME_TOPICS } from './welcome-content'

const INITIAL_TOPIC_ID: WelcomeTopicId = 'get-started'

function useShowWelcomeOnStartup(): [boolean, (show: boolean) => void] {
  const show = useSyncExternalStore(
    subscribeShowWelcomeOnStartup,
    shouldShowWelcomeOnStartup,
    () => false,
  )
  return [show, setShowWelcomeOnStartup]
}

function TopicGlyph({ src }: { src: string }): ReactElement {
  return (
    <img
      src={assetPath(src)}
      alt=""
      className="size-4 shrink-0 pixelated"
      draggable={false}
    />
  )
}

function AboutMurasakiPanel(): ReactElement {
  return (
    <ScrollArea className="min-h-0 flex-1">
      <article className="flex flex-col gap-2 px-1 py-1 text-(--button-text)">
        <header className="flex shrink-0 items-start gap-3">
          <img
            src={STARTUP_ARTWORK_DATA_URL}
            alt=""
            className="size-12 shrink-0 object-cover"
            draggable={false}
          />
          <div className="min-w-0">
            <h2 className="m-0 font-bold">Murasaki</h2>
            <p className="m-0.5">Windows 98 style React component library</p>
            <p className="m-0 text-(--gray-text)">@murasaki-io/react98</p>
          </div>
        </header>

        <p className="m-0">
          Murasaki recreates the Windows 98 look and feel for React, and powers this desktop.
          It is free and open source under the MIT license.
        </p>
        <p className="m-0">
          The millennium carries the warmth of childhood memories. Those chunky pixels,
          the classic desktop, the familiar chime &mdash; bringing them back with React is
          something that simply makes me happy.
        </p>
        <p className="m-0 italic text-(--gray-text)">life is hard. 做这个项目本身让我很开心。</p>
        <div className="flex flex-col gap-1">
          <a
            href={NPM_PACKAGE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="underline text-(--hot-tracking-color)"
          >
            @murasaki-io/react98 on npm
          </a>
          <a
            href={REPOSITORY_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="underline text-(--hot-tracking-color)"
          >
            github.com/zixing8284/murasaki
          </a>
        </div>
      </article>
    </ScrollArea>
  )
}

export function Welcome(_props: ProcessComponentProps): ReactElement {
  const { open } = useProcessActions()
  const [topicId, setTopicId] = useState<WelcomeTopicId>(INITIAL_TOPIC_ID)
  const [selectedItemId, setSelectedItemId] = useState<string | null>(
    () => getWelcomeTopic(INITIAL_TOPIC_ID).items[0]?.id ?? null,
  )
  const [showOnStartup, setShowOnStartup] = useShowWelcomeOnStartup()

  const topic = getWelcomeTopic(topicId)
  const selectedItem = topic.items.find(item => item.id === selectedItemId) ?? null

  const selectTopic = (nextId: WelcomeTopicId): void => {
    if (nextId === topicId)
      return
    setTopicId(nextId)
    setSelectedItemId(getWelcomeTopic(nextId).items[0]?.id ?? null)
  }

  const runItem = (item: WelcomeItem): void => {
    if (item.action.kind === 'link') {
      window.open(item.action.href, '_blank', 'noopener,noreferrer')
      return
    }
    open(item.action.appId)
  }

  const handleRun = (): void => {
    if (selectedItem)
      runItem(selectedItem)
  }

  const statusText = topicId === 'acknowledgments'
    ? ''
    : selectedItem?.detail ?? ''

  return (
    <div className="flex h-full min-h-0 flex-col bg-(--button-face)">
      <div className="flex min-h-0 flex-1 gap-2 overflow-hidden px-2 py-2">
        <nav aria-label="Welcome topics" className="flex w-36 shrink-0 flex-col gap-1 overflow-y-auto pr-1">
          {WELCOME_TOPICS.map(item => (
            <Button
              key={item.id}
              active={item.id === topicId}
              aria-pressed={item.id === topicId}
              className="inline-flex min-h-7 w-full min-w-0 shrink-0 items-center justify-start gap-1.5 px-2 text-left"
              onClick={() => selectTopic(item.id)}
            >
              <TopicGlyph src={item.icon} />
              {item.label}
            </Button>
          ))}
        </nav>

        <main className="flex min-h-0 min-w-0 flex-1 flex-col gap-2">
          {topicId === 'about'
            ? (
                <AboutMurasakiPanel />
              )
            : (
                <ListBox
                  ariaLabel={`${topic.label} items`}
                  className="min-h-10 flex-1"
                  value={selectedItemId ?? undefined}
                  onValueChange={setSelectedItemId}
                  onActivate={(value) => {
                    const item = topic.items.find(candidate => candidate.id === value)
                    if (item)
                      runItem(item)
                  }}
                >
                  {topic.items.map((item) => {
                    const showDetail = topicId === 'acknowledgments'
                    return (
                      <ListBoxItem
                        key={item.id}
                        value={item.id}
                        className={showDetail ? 'items-start whitespace-normal py-1' : undefined}
                      >
                        <TopicGlyph src={item.icon} />
                        <span className={showDetail ? 'flex min-w-0 flex-1 flex-col gap-0.5' : 'min-w-0 overflow-hidden text-ellipsis'}>
                          <span className={showDetail ? 'font-bold' : undefined}>{item.label}</span>
                          {showDetail && (
                            <span className="break-words text-inherit opacity-80">{item.detail}</span>
                          )}
                        </span>
                      </ListBoxItem>
                    )
                  })}
                </ListBox>
              )}
        </main>
      </div>

      <div className="flex shrink-0 items-center gap-2 px-3 pb-2">
        <div className="min-w-0 flex-1">
          <Checkbox
            checked={showOnStartup}
            onCheckedChange={setShowOnStartup}
            labelClassName="leading-3.25"
          >
            Show at startup
          </Checkbox>
        </div>
        <Button
          onClick={handleRun}
          disabled={!selectedItem}
          className={topicId === 'about'
            ? 'invisible shrink-0'
            : 'shrink-0'}
        >
          <u>R</u>
          un
        </Button>
      </div>

      <WindowStatusBar>
        <WindowStatusBarField inset="none" className="truncate">
          <span className="block min-h-lh">{statusText}</span>
        </WindowStatusBarField>
      </WindowStatusBar>
    </div>
  )
}
