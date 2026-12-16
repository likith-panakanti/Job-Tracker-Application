import { Component, computed, effect, inject, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { AuthService } from './auth.service';
import { JobService } from './job.service';
import { COLUMNS, JobApplication, Status } from './models';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent {
  private api = inject(JobService);
  readonly auth = inject(AuthService);

  readonly columns = COLUMNS;
  readonly jobs = signal<JobApplication[]>([]);
  readonly error = signal('');
  readonly total = computed(() => this.jobs().length);
  readonly active = computed(() =>
    this.jobs().filter((j) => j.status === 'APPLIED' || j.status === 'INTERVIEW').length);

  draft: JobApplication = this.emptyDraft();

  // Login form
  mode: 'login' | 'register' = 'login';
  email = '';
  password = '';
  readonly authError = signal('');

  constructor() {
    // Load the board whenever the user logs in; clear it on logout.
    effect(() => {
      if (this.auth.loggedIn()) this.load();
      else this.jobs.set([]);
    }, { allowSignalWrites: true });
  }

  submitAuth(): void {
    const call = this.mode === 'login'
      ? this.auth.login(this.email, this.password)
      : this.auth.register(this.email, this.password);
    call.subscribe({
      next: () => { this.password = ''; this.authError.set(''); },
      error: (err: HttpErrorResponse) => this.authError.set(this.describe(err))
    });
  }

  useDemo(): void {
    this.email = 'demo@jobtrackr.dev';
    this.password = 'demo1234';
    this.mode = 'login';
    this.submitAuth();
  }

  private describe(err: HttpErrorResponse): string {
    if (err.status === 0) return 'Cannot reach the API. Is the backend running?';
    if (err.status === 401) return 'Wrong email or password.';
    if (err.status === 409) return 'That email is already registered. Log in instead.';
    const fieldErrors = err.error?.errors;
    if (fieldErrors) return Object.values(fieldErrors).join(' ');
    return 'Something went wrong. Please try again.';
  }

  load(): void {
    this.api.list().subscribe({
      next: (jobs) => { this.jobs.set(jobs); this.error.set(''); },
      error: (err: HttpErrorResponse) => {
        if (err.status !== 401) this.error.set('Cannot reach the API. Start the backend on port 8080, then refresh.');
      }
    });
  }

  inColumn(status: Status): JobApplication[] {
    return this.jobs().filter((j) => j.status === status);
  }

  add(): void {
    if (!this.draft.company.trim() || !this.draft.role.trim()) return;
    this.api.create(this.draft).subscribe({
      next: (job) => { this.jobs.update((list) => [job, ...list]); this.draft = this.emptyDraft(); },
      error: () => this.error.set('Could not save the application.')
    });
  }

  move(job: JobApplication, status: Status): void {
    this.api.updateStatus(job.id!, status).subscribe((updated) =>
      this.jobs.update((list) => list.map((j) => (j.id === updated.id ? updated : j))));
  }

  remove(job: JobApplication): void {
    this.api.remove(job.id!).subscribe(() =>
      this.jobs.update((list) => list.filter((j) => j.id !== job.id)));
  }

  private emptyDraft(): JobApplication {
    return { company: '', role: '', location: '', link: '', status: 'WISHLIST' };
  }
}
