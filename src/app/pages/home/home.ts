import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { Chat } from "../../shared/components/chat/chat";

@Component({
  selector: 'app-home',
  imports: [Chat],
  templateUrl: './home.html',
  styleUrls: ['./home.css']
})
export class Home {
  private router = inject(Router);

    ahorcado(): void {
    this.router.navigate(['/ahorcado']);
  }
}
