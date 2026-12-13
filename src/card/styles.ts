export const CARD_STYLES = `
:host {
  display: block;
  touch-action: pan-y;
  -webkit-tap-highlight-color: transparent;
  font-family: var(--paper-font-body1_-_font-family, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif);
}

*, *::before, *::after {
  box-sizing: border-box;
}

.card {
  position: relative;
  border-radius: var(--ha-card-border-radius, 16px);
  border: 1px solid var(--htc-border);
  background: var(--htc-bg);
  color: var(--htc-text);
  padding: 15px 18px 13px 18px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  box-shadow: var(--ha-card-box-shadow, var(--htc-shadow));
  transition: background 0.45s ease, border-color 0.3s ease;
  user-select: none;
}

/* Dark theme tokens */
.card.theme-dark {
  --htc-surface: var(--ha-card-background, var(--card-background-color, #1C1D21));
  --htc-bg: var(--htc-surface);
  --htc-border: rgba(255, 255, 255, 0.08);
  --htc-shadow: 0 10px 26px rgba(0, 0, 0, 0.32);
  --htc-text: var(--primary-text-color, #F3F4F6);
  --htc-muted: var(--secondary-text-color, #9CA3AF);
  --htc-divider: rgba(255, 255, 255, 0.07);
  --htc-popup-bg: #25272F;
  --htc-popup-border: rgba(255, 255, 255, 0.15);
  --htc-orb-ring: #1C1D21;
  --htc-orb-fill: #22242C;
  --htc-heat: #FB923C;
  --htc-cool: #38BDF8;
  --htc-dhw: #C084FC;
  --htc-error: #F87171;
  --htc-warn: #FBBF24;
  --htc-off: #6B7280;
  --htc-frost: #BAE6FD;
}

/* Light theme tokens */
.card.theme-light {
  --htc-surface: var(--ha-card-background, var(--card-background-color, #FFFFFF));
  --htc-bg: var(--htc-surface);
  --htc-border: rgba(15, 23, 42, 0.09);
  --htc-shadow: 0 6px 20px rgba(15, 23, 42, 0.07);
  --htc-text: var(--primary-text-color, #0F172A);
  --htc-muted: var(--secondary-text-color, #64748B);
  --htc-divider: rgba(15, 23, 42, 0.08);
  --htc-popup-bg: #FFFFFF;
  --htc-popup-border: rgba(15, 23, 42, 0.14);
  --htc-orb-ring: #FFFFFF;
  --htc-orb-fill: #F8FAFC;
  --htc-heat: #EA580C;
  --htc-cool: #0284C7;
  --htc-dhw: #7C3AED;
  --htc-error: #DC2626;
  --htc-warn: #D97706;
  --htc-off: #94A3B8;
  --htc-frost: #0284C7;
}

/* Soft Fade background washes (default) */
.card.bg-soft_fade.theme-dark.fade-heating {
  background: radial-gradient(circle at 50% 42%, rgba(249, 115, 22, 0.14) 0%, var(--htc-surface) 68%);
}
.card.bg-soft_fade.theme-dark.fade-cooling {
  background: radial-gradient(circle at 50% 42%, rgba(56, 189, 248, 0.14) 0%, var(--htc-surface) 68%);
}
.card.bg-soft_fade.theme-dark.fade-dhw {
  background: radial-gradient(circle at 50% 42%, rgba(168, 85, 247, 0.16) 0%, var(--htc-surface) 68%);
}
.card.bg-soft_fade.theme-dark.fade-defrost {
  background: radial-gradient(circle at 50% 42%, rgba(56, 189, 248, 0.13) 0%, var(--htc-surface) 68%);
}
.card.bg-soft_fade.theme-dark.fade-error {
  background: radial-gradient(circle at 50% 42%, rgba(239, 68, 68, 0.15) 0%, var(--htc-surface) 68%);
}
.card.bg-soft_fade.theme-light.fade-heating {
  background: radial-gradient(circle at 50% 42%, rgba(234, 88, 12, 0.09) 0%, var(--htc-surface) 68%);
}
.card.bg-soft_fade.theme-light.fade-cooling {
  background: radial-gradient(circle at 50% 42%, rgba(2, 132, 199, 0.09) 0%, var(--htc-surface) 68%);
}
.card.bg-soft_fade.theme-light.fade-dhw {
  background: radial-gradient(circle at 50% 42%, rgba(124, 58, 237, 0.10) 0%, var(--htc-surface) 68%);
}
.card.bg-soft_fade.theme-light.fade-defrost {
  background: radial-gradient(circle at 50% 42%, rgba(56, 189, 248, 0.09) 0%, var(--htc-surface) 68%);
}
.card.bg-soft_fade.theme-light.fade-error {
  background: radial-gradient(circle at 50% 42%, rgba(220, 38, 38, 0.09) 0%, var(--htc-surface) 68%);
}

/* Header */
.card-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 28px;
}

.card-name {
  font-size: 14.5px;
  font-weight: 700;
  color: var(--htc-text);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.more-btn {
  background: transparent;
  border: none;
  color: var(--htc-muted);
  cursor: pointer;
  width: 36px;
  height: 36px;
  margin: -6px -8px -6px 0;
  border-radius: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.more-btn:hover {
  background: rgba(128, 128, 128, 0.12);
}

.more-btn:focus-visible,
button:focus-visible,
[role="slider"]:focus-visible {
  outline: 2px solid var(--htc-cool);
  outline-offset: 2px;
}

/* Dial stage */
.dial-stage {
  position: relative;
  width: 100%;
  max-width: 320px;
  height: 344px;
  margin: 0 auto;
  display: flex;
  justify-content: center;
  align-items: flex-start;
  touch-action: pan-y;
}

.dial-svg {
  width: 320px;
  height: 310px;
  max-width: 100%;
  display: block;
  touch-action: pan-y;
}

.grab-handle {
  touch-action: none;
  cursor: grab;
}

.grab-handle:active {
  cursor: grabbing;
}

.center-temp {
  transition: opacity 0.2s ease;
}

/* Subtle frost shimmer animation on Defrost */
@keyframes htc-frost-shimmer {
  0%, 100% { opacity: 0.92; }
  50% { opacity: 1; }
}

.frost-shimmer {
  animation: htc-frost-shimmer 3.2s ease-in-out infinite;
}

@media (prefers-reduced-motion: reduce) {
  .frost-shimmer,
  .card,
  .center-temp {
    animation: none !important;
    transition: none !important;
  }
}

/* Exact symmetrical vertical framing around dead-center temp (cy=152, gap=16px top & bottom) */
.sym-top {
  position: absolute;
  top: 103px;
  left: 0;
  right: 0;
  height: 15px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  font-size: 10.5px;
  font-weight: 700;
  letter-spacing: 0.1em;
  pointer-events: none;
}

.sym-bot {
  position: absolute;
  top: 186px;
  left: 0;
  right: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 5px;
  text-align: center;
  pointer-events: none;
}

.target-line {
  font-size: 13px;
  font-weight: 600;
  line-height: 1.15;
}

.badge-row {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 5px;
  pointer-events: auto;
}

.sub-badge {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  border: 1px solid transparent;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.08em;
  padding: 3px 9px;
  border-radius: 999px;
  background: transparent;
  cursor: default;
}

.sub-badge.is-clickable {
  cursor: pointer;
}

.sub-badge.kind-defrost {
  background: rgba(56, 189, 248, 0.16);
  border-color: rgba(125, 211, 252, 0.50);
  color: var(--htc-frost);
}

.sub-badge.kind-error {
  background: rgba(239, 68, 68, 0.18);
  border-color: rgba(248, 113, 113, 0.52);
  color: var(--htc-error);
}

.sub-badge.kind-warning,
.sub-badge.kind-buh,
.sub-badge.kind-low_pressure {
  background: rgba(245, 158, 11, 0.16);
  border-color: rgba(251, 191, 36, 0.48);
  color: var(--htc-warn);
}

.sub-badge.kind-protection {
  background: rgba(56, 189, 248, 0.15);
  border-color: rgba(251, 191, 36, 0.50);
  color: var(--htc-frost);
}

.err-desc {
  font-size: 10px;
  font-weight: 600;
  max-width: 128px;
  line-height: 1.25;
  color: var(--htc-error);
}

.write-notice {
  font-size: 10px;
  font-weight: 600;
  color: var(--htc-warn);
}

/* Hidden accessible keyboard sliders */
.sr-sliders {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
}

.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  border: 0;
}

/* Sculpted Wing-Pill Control Dock */
.ctrl-row {
  position: absolute;
  bottom: 4px;
  left: 0;
  right: 0;
  display: flex;
  align-items: center;
  justify-content: center;
}

.dock {
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
}

.wing,
.wing-split {
  height: 44px;
  display: flex;
  align-items: center;
  border: 1.4px solid transparent;
  overflow: hidden;
}

.wing {
  width: 82px;
  justify-content: center;
  cursor: pointer;
  padding: 0;
  background: transparent;
}

.wing-split {
  width: 104px;
}

.wing-left {
  border-radius: 999px 10px 10px 999px;
  margin-right: -12px;
  padding-right: 12px;
}

.wing-right {
  border-radius: 10px 999px 999px 10px;
  margin-left: -12px;
  padding-left: 12px;
}

.split-half {
  flex: 1;
  min-width: 44px;
  height: 100%;
  border: none;
  background: transparent;
  color: inherit;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0;
}

.split-div {
  width: 1px;
  height: 18px;
  flex-shrink: 0;
}

.wing:disabled,
.split-half:disabled {
  opacity: 0.34;
  cursor: not-allowed;
}

.wing:not(:disabled):active,
.split-half:not(:disabled):active {
  filter: brightness(1.18);
}

/* Mode-tinted wing palettes */
.tone-heat {
  background: rgba(251, 146, 60, 0.13);
  border-color: rgba(251, 146, 60, 0.36);
  color: var(--htc-heat);
}
.theme-light .tone-heat {
  background: rgba(234, 88, 12, 0.09);
  border-color: rgba(234, 88, 12, 0.32);
}

.tone-cool {
  background: rgba(56, 189, 248, 0.13);
  border-color: rgba(56, 189, 248, 0.36);
  color: var(--htc-cool);
}
.theme-light .tone-cool {
  background: rgba(2, 132, 199, 0.09);
  border-color: rgba(2, 132, 199, 0.32);
}

.tone-dhw {
  background: rgba(192, 132, 252, 0.14);
  border-color: rgba(192, 132, 252, 0.38);
  color: var(--htc-dhw);
}
.theme-light .tone-dhw {
  background: rgba(124, 58, 237, 0.09);
  border-color: rgba(124, 58, 237, 0.32);
}

.tone-off,
.tone-unavailable {
  background: rgba(148, 163, 184, 0.08);
  border-color: rgba(148, 163, 184, 0.22);
  color: var(--htc-off);
}

.tone-error {
  background: rgba(239, 68, 68, 0.12);
  border-color: rgba(239, 68, 68, 0.34);
  color: var(--htc-error);
}

/* Center circular mode orb */
.center-orb {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  position: relative;
  z-index: 2;
  padding: 2px;
  border: none;
  cursor: pointer;
  box-shadow: 0 0 0 4px var(--htc-orb-ring);
  display: flex;
  align-items: center;
  justify-content: center;
}

.orb-inner {
  width: 100%;
  height: 100%;
  border-radius: 50%;
  background: var(--htc-orb-fill);
  display: flex;
  align-items: center;
  justify-content: center;
}

.center-orb.orb-heat {
  background: rgba(251, 146, 60, 0.62);
}
.center-orb.orb-cool {
  background: rgba(56, 189, 248, 0.62);
}
.center-orb.orb-dhw {
  background: rgba(192, 132, 252, 0.65);
}
.center-orb.orb-auto {
  background: linear-gradient(135deg, rgba(251, 146, 60, 0.75) 0%, rgba(251, 146, 60, 0.55) 48%, rgba(56, 189, 248, 0.55) 52%, rgba(56, 189, 248, 0.75) 100%);
}
.center-orb.orb-off,
.center-orb.orb-unavailable {
  background: rgba(148, 163, 184, 0.35);
}
.center-orb.orb-error {
  background: rgba(239, 68, 68, 0.65);
}

/* Foldable mode popup (1-row pill or 2-row stacked when DHW off-control is supported) */
.mode-popup {
  position: absolute;
  bottom: 58px;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding: 5px 6px;
  border-radius: 999px;
  background: var(--htc-popup-bg);
  border: 1px solid var(--htc-popup-border);
  box-shadow: 0 12px 30px rgba(0, 0, 0, 0.42);
  z-index: 20;
  white-space: nowrap;
}

.mode-popup.has-dhw-row {
  border-radius: 18px;
  padding: 8px 10px 7px 10px;
  gap: 5px;
}

.pop-section-title {
  font-size: 9.5px;
  font-weight: 700;
  letter-spacing: 0.11em;
  text-transform: uppercase;
  color: var(--htc-muted);
  text-align: center;
  line-height: 1;
  padding: 1px 0 2px 0;
}

.pop-row {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
}

.pop-divider {
  width: 100%;
  height: 1px;
  margin: 2px 0;
  background: var(--htc-divider);
}

.pop-item {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  min-height: 36px;
  padding: 5px 10px;
  border-radius: 999px;
  border: none;
  background: transparent;
  font-size: 11.5px;
  font-weight: 600;
  color: var(--htc-muted);
  cursor: pointer;
}

.pop-item:hover {
  background: rgba(128, 128, 128, 0.12);
}

.pop-item.is-active {
  font-weight: 700;
  background: rgba(148, 163, 184, 0.20);
  color: var(--htc-text);
}

.pop-item.is-active-heat {
  background: rgba(251, 146, 60, 0.18);
}

.pop-item.is-active-cool {
  background: rgba(56, 189, 248, 0.18);
}

.pop-item.is-active-auto {
  background: linear-gradient(90deg, rgba(251, 146, 60, 0.16), rgba(56, 189, 248, 0.16));
}

.pop-item.is-dhw-active {
  font-weight: 700;
  color: var(--htc-text);
  background: rgba(192, 132, 252, 0.20);
}

.pop-item.is-confirm {
  background: rgba(239, 68, 68, 0.20);
  color: var(--htc-error);
  font-weight: 700;
}

/* Error Diagnostic Popover */
.error-popover {
  position: absolute;
  left: 16px;
  right: 16px;
  bottom: 56px;
  background: var(--htc-popup-bg);
  border: 1px solid rgba(239, 68, 68, 0.45);
  border-radius: 14px;
  padding: 12px 14px;
  box-shadow: 0 14px 32px rgba(0, 0, 0, 0.50);
  z-index: 25;
  text-align: left;
}

.err-pop-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 6px;
}

.err-pop-title {
  font-size: 12.5px;
  font-weight: 700;
  color: var(--htc-error);
}

.err-pop-close {
  background: transparent;
  border: 1px solid var(--htc-divider);
  border-radius: 999px;
  color: var(--htc-muted);
  font-size: 11px;
  padding: 3px 9px;
  cursor: pointer;
}

.err-pop-body {
  font-size: 11.5px;
  line-height: 1.4;
  color: var(--htc-text);
}

.err-pop-meta {
  margin-top: 8px;
  font-size: 11px;
  color: var(--htc-muted);
  font-weight: 600;
}

/* Consolidated Bottom Telemetry Footer */
.card-footer {
  margin-top: 6px;
  padding-top: 10px;
  border-top: 1px solid var(--htc-divider);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
  gap: 8px;
  font-size: 11.5px;
  color: var(--htc-muted);
  font-weight: 600;
  cursor: pointer;
}

.footer-chip {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

.footer-btn {
  border: none;
  background: transparent;
  color: inherit;
  font: inherit;
  padding: 2px 6px;
  margin: -2px -4px;
  border-radius: 8px;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

.footer-btn:hover {
  background: rgba(128, 128, 128, 0.14);
}

.f-strong {
  color: var(--htc-text);
  font-weight: 700;
}

.f-sep {
  opacity: 0.4;
}

/* Collapsible Telemetry Peek */
.peek-panel {
  margin-top: 8px;
  padding-top: 8px;
  border-top: 1px dashed var(--htc-divider);
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px 6px;
  text-align: center;
}

.peek-cell {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.peek-lbl {
  font-size: 10px;
  color: var(--htc-muted);
  font-weight: 600;
}

.peek-val {
  font-size: 11.5px;
  color: var(--htc-text);
  font-weight: 700;
}
`;
