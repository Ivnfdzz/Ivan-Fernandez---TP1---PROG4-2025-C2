import { Component } from '@angular/core';
import { Chat } from "../../../shared/components/chat/chat";

@Component({
  selector: 'app-home',
  imports: [Chat],
  templateUrl: './home.html',
  styleUrl: './home.css'
})
export class Home {

}
