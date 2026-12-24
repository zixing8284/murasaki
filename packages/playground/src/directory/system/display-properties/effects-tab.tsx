import type { CrtTuningSettings } from '../../../hooks/use-crt-tuning'
import {
  Button,
  Checkbox,
  GroupBox,
  Slider,
} from '@murasaki-io/react98'
import { areCrtTuningSettingsEqual } from '../../../hooks/use-crt-tuning'
import { ScrollableTabPanel } from './scrollable-tab-panel'

const CRT_PRESETS = {
  soft: {
    label: 'Soft CRT',
    settings: {
      scanlineOpacity: 0.18,
      jitterAmount: 0.08,
      rollDuration: 24,
      rollOpacity: 0.04,
    },
  },
  arcade: {
    label: 'Arcade CRT',
    settings: {
      scanlineOpacity: 0.24,
      jitterAmount: 0.28,
      rollDuration: 18,
      rollOpacity: 0.08,
    },
  },
  heavy: {
    label: 'Heavy CRT',
    settings: {
      scanlineOpacity: 0.4,
      jitterAmount: 1.1,
      rollDuration: 12,
      rollOpacity: 0.16,
    },
  },
} as const

interface EffectsTabProps {
  canUseMonitorFrame?: boolean
  canToggleFillScreen?: boolean
  currentMonitorFrame: boolean
  onMonitorFrameChange: (value: boolean) => void
  currentFillScreen: boolean
  onFillScreenChange: (value: boolean) => void
  currentCrtEnabled: boolean
  onCrtEnabledChange: (value: boolean) => void
  currentCrtTuning: CrtTuningSettings
  onCrtTuningChange: (value: CrtTuningSettings) => void
  currentGradientEnabled: boolean
  onGradientEnabledChange: (value: boolean) => void
}

export function EffectsTab({
  canUseMonitorFrame = true,
  canToggleFillScreen = true,
  currentMonitorFrame,
  onMonitorFrameChange,
  currentFillScreen,
  onFillScreenChange,
  currentCrtEnabled,
  onCrtEnabledChange,
  currentCrtTuning,
  onCrtTuningChange,
  currentGradientEnabled,
  onGradientEnabledChange,
}: EffectsTabProps): React.ReactElement {
  const crtTuningDisabled = !currentCrtEnabled
  const disabledTextClass = crtTuningDisabled
    ? 'text-(--gray-text) [text-shadow:1px_1px_0_var(--button-hilight)]'
    : 'text-(--button-text)'

  return (
    <ScrollableTabPanel value="effects" className="gap-3 px-1 py-1">
      <GroupBox label="Display & Effects" className="px-2.5 pb-3 pt-2.5">
        <div className="flex flex-col gap-2.5">
          <Checkbox
            checked={currentGradientEnabled}
            onCheckedChange={onGradientEnabledChange}
          >
            Use gradient title bars
          </Checkbox>

          <Checkbox
            checked={canUseMonitorFrame
              ? currentMonitorFrame
              : false}
            disabled={!canUseMonitorFrame}
            onCheckedChange={onMonitorFrameChange}
          >
            Show CRT monitor frame
          </Checkbox>
          {!canUseMonitorFrame && (
            <div className="text-[10px] text-(--gray-text)">
              Unavailable on mobile layout.
            </div>
          )}

          <Checkbox
            checked={canToggleFillScreen
              ? currentFillScreen
              : true}
            disabled={!canToggleFillScreen}
            onCheckedChange={onFillScreenChange}
          >
            Cover full screen (fill viewport)
          </Checkbox>
          {!canToggleFillScreen && (
            <div className="text-[10px] text-(--gray-text)">
              Always enabled on mobile layout.
            </div>
          )}
        </div>
      </GroupBox>

      <GroupBox label="CRT Monitor" className="px-2.5 pb-3 pt-2.5">
        <div className="flex flex-col gap-2">
          <Checkbox
            checked={currentCrtEnabled}
            onCheckedChange={onCrtEnabledChange}
          >
            Enable CRT monitor effect
          </Checkbox>

          <div className="flex flex-col gap-2 pt-1">
            <div className={disabledTextClass}>CRT tuning</div>

            <div className="flex flex-wrap items-center gap-1">
              <span className={`mr-1 ${disabledTextClass}`}>Presets:</span>
              {Object.values(CRT_PRESETS).map((preset) => {
                const active = areCrtTuningSettingsEqual(currentCrtTuning, preset.settings)
                return (
                  <Button
                    key={preset.label}
                    className="min-w-18"
                    disabled={crtTuningDisabled || active}
                    onClick={() => onCrtTuningChange(preset.settings)}
                  >
                    {preset.label}
                  </Button>
                )
              })}
            </div>

            <label className={`grid grid-cols-[6.5rem_1fr_auto] items-center gap-2 ${disabledTextClass}`}>
              <span>Scanlines</span>
              <Slider
                disabled={crtTuningDisabled}
                min={0}
                max={0.6}
                step={0.01}
                value={currentCrtTuning.scanlineOpacity}
                onValueChange={value => onCrtTuningChange({ ...currentCrtTuning, scanlineOpacity: value })}
              />
              <span className="w-7 text-right">{Math.round(currentCrtTuning.scanlineOpacity * 100)}</span>
            </label>

            <label className={`grid grid-cols-[6.5rem_1fr_auto] items-center gap-2 ${disabledTextClass}`}>
              <span>Jitter</span>
              <Slider
                disabled={crtTuningDisabled}
                min={0}
                max={2}
                step={0.02}
                value={currentCrtTuning.jitterAmount}
                onValueChange={value => onCrtTuningChange({ ...currentCrtTuning, jitterAmount: value })}
              />
              <span className="w-7 text-right">{currentCrtTuning.jitterAmount.toFixed(2)}</span>
            </label>

            <label className={`grid grid-cols-[6.5rem_1fr_auto] items-center gap-2 ${disabledTextClass}`}>
              <span>Roll (sec)</span>
              <Slider
                disabled={crtTuningDisabled}
                min={8}
                max={40}
                step={0.5}
                value={currentCrtTuning.rollDuration}
                onValueChange={value => onCrtTuningChange({ ...currentCrtTuning, rollDuration: value })}
              />
              <span className="w-7 text-right">{currentCrtTuning.rollDuration.toFixed(1)}</span>
            </label>

            <label className={`grid grid-cols-[6.5rem_1fr_auto] items-center gap-2 ${disabledTextClass}`}>
              <span>Roll fade</span>
              <Slider
                disabled={crtTuningDisabled}
                min={0}
                max={0.25}
                step={0.01}
                value={currentCrtTuning.rollOpacity}
                onValueChange={value => onCrtTuningChange({ ...currentCrtTuning, rollOpacity: value })}
              />
              <span className="w-7 text-right">{Math.round(currentCrtTuning.rollOpacity * 100)}</span>
            </label>
          </div>
        </div>
      </GroupBox>
    </ScrollableTabPanel>
  )
}
