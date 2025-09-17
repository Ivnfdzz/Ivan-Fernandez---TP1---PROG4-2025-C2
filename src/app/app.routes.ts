import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
    { path: '', redirectTo: '/home', pathMatch: 'full' },
    { path: 'home', loadComponent: () => import('./pages/home/home').then(m => m.Home) },
    { path: 'quien-soy', loadComponent: () => import('./pages/quien-soy/quien-soy').then(m => m.QuienSoy), canActivate: [authGuard] },
    { path: 'login', loadComponent: () => import('./pages/login/login').then(m => m.Login) },
    { path: 'registro', loadComponent: () => import('./pages/registro/registro').then(m => m.Registro) },
    
    // Rutas protegidas
    { path: 'ahorcado', loadComponent: () => import('./pages/ahorcado-page/ahorcado-page').then(m => m.Ahorcado), canActivate: [authGuard] },
    { path: 'ahorcado/play', loadComponent: () => import('./features/games/ahorcado/ahorcado/ahorcado-game').then(m => m.AhorcadoGame), canActivate: [authGuard] },
    //{ path: 'mayor-menor', loadComponent: () => import('./features/juegos/mayor-menor/mayor-menor').then(m => m.MayorMenor), canActivate: [authGuard] },
    //{ path: 'chat', loadComponent: () => import('./features/chat/chat').then(m => m.Chat), canActivate: [authGuard] },
    
    { path: '**', redirectTo: '/home' }
];
