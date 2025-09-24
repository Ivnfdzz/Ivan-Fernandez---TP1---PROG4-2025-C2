import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

import { Chat } from "../../shared/components/chat/chat";

@Component({
  selector: 'app-home',
  imports: [Chat, RouterLink],
  templateUrl: './home.html',
  styleUrls: ['./home.css']
})
export class Home {
}
