import { Component, computed, effect, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClientModule } from '@angular/common/http';
import { SwapiService } from './core/swapi.service';
import { Film, Person } from './core/types';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, HttpClientModule, FormsModule],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent {
  title = 'Star Wars Movies';
  loading = signal(true);
  error = signal<string | null>(null);
  films = signal<Film[]>([]);
  query = signal('');

  // peopleByFilm holds characters once expanded
  peopleByFilm = new Map<string, Person[]>();
  expanded = signal<string | null>(null);

  filtered = computed(() => {
    const q = this.query().trim().toLowerCase();
    if (!q) return this.films();
    return this.films().filter(f => f.title.toLowerCase().includes(q));
  });

  constructor(private api: SwapiService) {
    this.api.getFilms().subscribe({
      next: (films) => { this.films.set(films); this.loading.set(false); },
      error: () => { this.error.set('Failed to load films'); this.loading.set(false); }
    });
  }

  toggleCharacters(film: Film) {
    const key = film.title;
    const isOpen = this.expanded() === key;
    this.expanded.set(isOpen ? null : key);
    if (!isOpen && !this.peopleByFilm.has(key)) {
      this.api.getPeople(film.characters).subscribe({
        next: people => this.peopleByFilm.set(key, people),
        error: () => this.error.set('Failed to load characters')
      });
    }
  }
}
