import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { AlreadyLoggedGuard } from './core/guards/alreadyLogged.guard';

export const routes: Routes = [
    { path: '', redirectTo: '/home', pathMatch: 'full' },
    { path: 'home', loadComponent: () => import('./pages/home/home').then(m => m.Home) },
    { path: 'quien-soy', loadComponent: () => import('./pages/quien-soy/quien-soy').then(m => m.QuienSoy), canActivate: [authGuard] },
    { path: 'login', loadComponent: () => import('./pages/login/login').then(m => m.Login), canActivate: [AlreadyLoggedGuard] },
    { path: 'registro', loadComponent: () => import('./pages/registro/registro').then(m => m.Registro), canActivate: [AlreadyLoggedGuard]  },
    { path: 'resultados', loadComponent: () => import ('./pages/resultados/resultados').then(m => m.Resultados), canActivate: [authGuard] },
    
    // Rutas protegidas
    { path: 'ahorcado', loadComponent: () => import('./pages/ahorcado-page/ahorcado-page').then(m => m.AhorcadoPage) },
    { path: 'ahorcado/play', loadComponent: () => import('./games/ahorcado/ahorcado-game/ahorcado-game').then(m => m.AhorcadoGame), canActivate: [authGuard] },
    { path: 'mayor-menor', loadComponent: () => import('./pages/mayor-menor-page/mayor-menor-page').then(m => m.MayorMenorPage) },
    { path: 'mayor-menor/play', loadComponent: () => import('./games/mayor-menor/mayor-menor-game/mayor-menor-game').then(m => m.MayorMenorGame), canActivate: [authGuard] },
    { path: 'preguntados', loadComponent: () => import('./pages/preguntados-page/preguntados-page').then(m => m.PreguntadosPage) },
    { path: 'preguntados/play', loadComponent: () => import('./games/preguntados/preguntados-game/preguntados-game').then(m => m.PreguntadosGame), canActivate: [authGuard] },
    { path: 'song-guesser/play', loadComponent: () => import('./games/song-guesser/song-guesser-game/song-guesser-game').then(m => m.SongGuesserGame) },
];
