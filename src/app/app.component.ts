import { CommonModule } from '@angular/common';
import { Component, HostListener } from '@angular/core';

type Lesson = {
  id: number;
  title: string;
  description: string;
  passage: string;
};

type KeyDefinition = {
  code: string;
  english: string;
  hindi: string;
  finger: string;
  hand: 'left' | 'right';
};

// Keep this map data-driven. Replace the empty Hindi values with the exact
// Remington variant supplied for this project; do not assume Kruti Dev or InScript.
const REMINGTON_KEYS: KeyDefinition[] = [
  { code: 'KeyA', english: 'A', hindi: '', finger: 'Left little', hand: 'left' },
  { code: 'KeyS', english: 'S', hindi: '', finger: 'Left ring', hand: 'left' },
  { code: 'KeyD', english: 'D', hindi: '', finger: 'Left middle', hand: 'left' },
  { code: 'KeyF', english: 'F', hindi: '', finger: 'Left index', hand: 'left' },
  { code: 'KeyJ', english: 'J', hindi: '', finger: 'Right index', hand: 'right' },
  { code: 'KeyK', english: 'K', hindi: '', finger: 'Right middle', hand: 'right' },
  { code: 'KeyL', english: 'L', hindi: '', finger: 'Right ring', hand: 'right' },
  { code: 'Semicolon', english: ';', hindi: '', finger: 'Right little', hand: 'right' }
];

const LESSONS: Lesson[] = [
  {
    id: 1,
    title: 'Getting Started',
    description: 'Learn the keyboard, posture and how to practise accurately.',
    passage: 'अच्छी टाइपिंग के लिए सही मुद्रा और नियमित अभ्यास आवश्यक है।'
  },
  {
    id: 2,
    title: 'Basic Hindi Practice',
    description: 'Build confidence with short Hindi words and simple lines.',
    passage: 'भारत एक महान देश है। हमें प्रतिदिन अभ्यास करना चाहिए।'
  },
  {
    id: 3,
    title: 'Words and Sentences',
    description: 'Practise complete words, spacing and punctuation.',
    passage: 'समय का सही उपयोग सफलता की पहली सीढ़ी है।'
  }
];

@Component({
  selector: 'ht-root',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './app.component.html'
})
export class AppComponent {
  readonly lessons = LESSONS;
  readonly keys = REMINGTON_KEYS;
  selectedLesson = LESSONS[0];
  typedText = '';
  startedAt = 0;
  elapsedSeconds = 0;
  correctCharacters = 0;
  totalCharacters = 0;
  completedLessons = this.loadProgress();
  layoutReady = false;

  get targetText(): string {
    return this.selectedLesson.passage;
  }

  get accuracy(): number {
    return this.totalCharacters === 0 ? 100 : Math.round((this.correctCharacters / this.totalCharacters) * 100);
  }

  get wpm(): number {
    if (!this.startedAt || this.elapsedSeconds < 1) return 0;
    return Math.round((this.correctCharacters / 5) / (this.elapsedSeconds / 60));
  }

  get progressPercent(): number {
    return Math.round((this.completedLessons.length / this.lessons.length) * 100);
  }

  chooseLesson(lesson: Lesson): void {
    this.selectedLesson = lesson;
    this.resetPractice();
  }

  onTyping(event: Event): void {
    const input = event.target as HTMLTextAreaElement;
    this.typedText = input.value;
    if (!this.startedAt && this.typedText.length > 0) this.startedAt = Date.now();
    this.totalCharacters = this.typedText.length;
    this.correctCharacters = 0;
    for (let i = 0; i < this.typedText.length; i++) {
      if (this.typedText[i] === this.targetText[i]) this.correctCharacters++;
    }
    this.elapsedSeconds = this.startedAt ? Math.max(1, Math.floor((Date.now() - this.startedAt) / 1000)) : 0;
    if (this.typedText === this.targetText) this.completeLesson();
  }

  resetPractice(): void {
    this.typedText = '';
    this.startedAt = 0;
    this.elapsedSeconds = 0;
    this.correctCharacters = 0;
    this.totalCharacters = 0;
  }

  completeLesson(): void {
    if (!this.completedLessons.includes(this.selectedLesson.id)) {
      this.completedLessons = [...this.completedLessons, this.selectedLesson.id];
      try {
        localStorage.setItem('hindi-typing-progress', JSON.stringify(this.completedLessons));
      } catch {
        // Progress remains available for the current session if storage is blocked.
      }
    }
  }

  isComplete(lesson: Lesson): boolean {
    return this.completedLessons.includes(lesson.id);
  }

  private loadProgress(): number[] {
    try {
      const value = localStorage.getItem('hindi-typing-progress');
      const parsed: unknown = value ? JSON.parse(value) : [];
      return Array.isArray(parsed) ? parsed.filter((item): item is number => typeof item === 'number') : [];
    } catch {
      return [];
    }
  }

  @HostListener('window:keydown', ['$event'])
  preventAccidentalShortcuts(event: KeyboardEvent): void {
    if (event.key === 'Escape') this.resetPractice();
  }
}