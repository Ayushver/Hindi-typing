import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';

type KeyDefinition = {
  code: string;
  english: string;
  hindi: string;
  finger: string;
  hand: 'left' | 'right';
};

const REMINGTON_KEYS: KeyDefinition[] = [
  { code: 'KeyA', english: 'A', hindi: 'ं', finger: 'Little', hand: 'left' },
  { code: 'KeyS', english: 'S', hindi: 'े', finger: 'Ring', hand: 'left' },
  { code: 'KeyD', english: 'D', hindi: 'क', finger: 'Middle', hand: 'left' },
  { code: 'KeyF', english: 'F', hindi: 'ि', finger: 'Index', hand: 'left' },
  { code: 'KeyG', english: 'G', hindi: 'ह', finger: 'Index reach', hand: 'left' },
  { code: 'KeyH', english: 'H', hindi: 'ी', finger: 'Index reach', hand: 'right' },
  { code: 'KeyJ', english: 'J', hindi: 'र', finger: 'Index', hand: 'right' },
  { code: 'KeyK', english: 'K', hindi: 'ा', finger: 'Middle', hand: 'right' },
  { code: 'KeyL', english: 'L', hindi: 'स', finger: 'Ring', hand: 'right' },
  { code: 'Semicolon', english: ';', hindi: 'य', finger: 'Little', hand: 'right' }
];

const HOME_ROW_DRILL: string[] = [
  'KeyD','Space','KeyD','Space','KeyJ','Space','KeyJ','Space',
  'KeyL','Space','KeyL','Space','Semicolon','Space','Semicolon','Space',
  'KeyG','Space','KeyG','Space','KeyK','Space','KeyK','Space',
  'KeyF','Space','KeyF','Space','KeyH','Space','KeyH','Space',
  'KeyS','Space','KeyS'
];

const KEY_LABELS: Record<string, string> = {
  KeyA: 'ं', KeyS: 'े', KeyD: 'क', KeyF: 'ि', KeyG: 'ह',
  KeyH: 'ी', KeyJ: 'र', KeyK: 'ा', KeyL: 'स', Semicolon: 'य',
  Space: '␣'
};

@Component({
  selector: 'ht-root',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './app.component.html'
})
export class AppComponent {
  readonly keys = REMINGTON_KEYS;
  readonly targetCodes = HOME_ROW_DRILL;
  readonly targetGlyphs = HOME_ROW_DRILL.map(code => KEY_LABELS[code] ?? '');
  typedCodes: string[] = [];
  startedAt = 0;
  elapsedSeconds = 0;
  incorrectAttempts = 0;
  correctedAttempts = 0;
  isPaused = false;
  isComplete = false;
  lastFeedback = '';
  lastFeedbackType: 'correct' | 'incorrect' | 'info' = 'info';
  completedLessons = this.loadProgress();

  get correctCharacters(): number { return this.typedCodes.length; }
  // Backward-compatible template aliases for older Lesson 1 markup.
  get typedText(): string { return this.typedCodes.map(code => KEY_LABELS[code] ?? '').join(''); }
  get targetText(): string { return this.targetGlyphs.join(''); }
  get totalAttempts(): number { return this.correctCharacters + this.incorrectAttempts; }
  get accuracy(): number {
    return this.totalAttempts === 0 ? 100 : Math.round((this.correctCharacters / this.totalAttempts) * 100);
  }
  get wpm(): number {
    return this.elapsedSeconds < 1 ? 0 : Math.round((this.correctCharacters / 5) / (this.elapsedSeconds / 60));
  }
  get progressPercent(): number {
    return Math.round((this.correctCharacters / this.targetCodes.length) * 100);
  }
  get nextKey(): KeyDefinition | undefined {
    const code = this.targetCodes[this.typedCodes.length];
    return this.keys.find(key => key.code === code);
  }
  get nextFinger(): string {
    if (this.targetCodes[this.typedCodes.length] === 'Space') return 'Thumb';
    return this.nextKey?.finger ?? '—';
  }

  handleKeydown(event: KeyboardEvent): void {
    if (this.isPaused || this.isComplete) {
      if (event.key !== 'Tab') event.preventDefault();
      return;
    }
    if (event.code === 'Backspace') {
      event.preventDefault();
      if (this.typedCodes.length > 0) {
        this.typedCodes = this.typedCodes.slice(0, -1);
        this.correctedAttempts++;
        this.lastFeedback = 'पिछली सही key हटाई गई। दोबारा कोशिश करें।';
        this.lastFeedbackType = 'info';
      }
      return;
    }
    if (event.code === 'Tab' || event.code === 'ShiftLeft' || event.code === 'ShiftRight' ||
        event.code === 'ControlLeft' || event.code === 'ControlRight' ||
        event.code === 'AltLeft' || event.code === 'AltRight') return;

    event.preventDefault();
    if (!this.startedAt) this.startedAt = Date.now();
    const expected = this.targetCodes[this.typedCodes.length];
    if (!expected) return;

    if (event.code === expected) {
      this.typedCodes = [...this.typedCodes, event.code];
      this.lastFeedback = 'सही! अगली key दबाएँ।';
      this.lastFeedbackType = 'correct';
      this.updateElapsed();
      if (this.typedCodes.length === this.targetCodes.length) this.finishLesson();
    } else {
      this.incorrectAttempts++;
      const expectedLabel = KEY_LABELS[expected] ?? expected;
      this.lastFeedback = `फिर कोशिश करें — अगली key पर “${expectedLabel}” है।`;
      this.lastFeedbackType = 'incorrect';
      this.updateElapsed();
    }
  }

  updateElapsed(): void {
    if (this.startedAt) this.elapsedSeconds = Math.max(1, Math.floor((Date.now() - this.startedAt) / 1000));
  }

  resetPractice(): void {
    this.typedCodes = [];
    this.startedAt = 0;
    this.elapsedSeconds = 0;
    this.incorrectAttempts = 0;
    this.correctedAttempts = 0;
    this.isPaused = false;
    this.isComplete = false;
    this.lastFeedback = 'टाइपिंग शुरू करने के लिए अगली सही key दबाएँ।';
    this.lastFeedbackType = 'info';
  }

  togglePause(): void {
    // Capture time spent typing before pausing so the pause interval is excluded.
    if (!this.isPaused) this.updateElapsed();
    this.isPaused = !this.isPaused;
    if (!this.isPaused && this.startedAt) this.startedAt = Date.now() - this.elapsedSeconds * 1000;
    this.lastFeedback = this.isPaused ? 'अभ्यास रोक दिया गया है।' : 'अभ्यास फिर से शुरू करें।';
    this.lastFeedbackType = 'info';
  }

  finishLesson(): void {
    this.updateElapsed();
    this.isComplete = true;
    if (this.accuracy >= 85 && !this.completedLessons.includes(1)) {
      this.completedLessons = [...this.completedLessons, 1];
      try { localStorage.setItem('hindi-typing-progress', JSON.stringify(this.completedLessons)); } catch { /* local-only fallback */ }
    }
    this.lastFeedback = this.accuracy >= 85
      ? 'बधाई हो! आपने पहला पाठ पूरा कर लिया।'
      : 'अभ्यास पूरा हुआ, लेकिन 85% accuracy के लिए फिर से प्रयास करें।';
    this.lastFeedbackType = this.accuracy >= 85 ? 'correct' : 'info';
  }

  isKeyComplete(index: number): boolean { return index < this.typedCodes.length; }
  isKeyCurrent(index: number): boolean { return index === this.typedCodes.length && !this.isComplete; }
  isLessonComplete(): boolean { return this.completedLessons.includes(1); }

  private loadProgress(): number[] {
    try {
      const raw = localStorage.getItem('hindi-typing-progress');
      const parsed: unknown = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed.filter((item): item is number => typeof item === 'number') : [];
    } catch { return []; }
  }
}