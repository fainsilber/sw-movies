import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map, Observable, forkJoin, shareReplay } from 'rxjs';
import { Film, Person } from './types';

@Injectable({ providedIn: 'root' })
export class SwapiService {
  // Force HTTPS no matter what URL we get back
  private forceHttps = (url: string) => url.replace(/^http:\/\//i, 'https://');

  // private base = 'https://swapi.dev/api'; // didn't work in https mode
  //private base = 'https://swapi.info/api'; // didn't work CORS block  
  private base = 'https://swapi.py4e.com/api'; //
  private films$?: Observable<Film[]>;
  private peopleCache = new Map<string, Observable<Person>>();

  constructor(private http: HttpClient) {}

  getFilms(): Observable<Film[]> {
    if (!this.films$) {
      this.films$ = this.http
        .get<{ results: Film[] }>(`${this.base}/films/?format=json`)
        .pipe(map(r => r.results), shareReplay(1));
    }
    return this.films$;
  }

  getPerson(url: string): Observable<Person> {
    const key = this.forceHttps(url);
    let cached = this.peopleCache.get(key);
    if (!cached) {
      cached = this.http.get<Person>(key).pipe(shareReplay(1));
      this.peopleCache.set(key, cached);
    }
    return cached;
  }

  getPeople(urls: string[]): Observable<Person[]> {
    const reqs = urls.map(u => this.getPerson(u));
    return forkJoin(reqs);
  }
}
