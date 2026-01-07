export default class SoundManager {
  constructor() {
    this.correctSound = new Audio("../sounds/true.wav");
    this.wrongSound = new Audio("../sounds/false.mp3");
  }

  playCorrect() {
    this.correctSound.currentTime = 0;
    this.correctSound.play();
  }

  playWrong() {
    this.wrongSound.currentTime = 0;
    this.wrongSound.play();
  }
}
