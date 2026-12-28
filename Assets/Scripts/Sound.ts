/** Every sound of the experience, by name. One voice speaks at a time; small sounds may overlap it. */
const TRACKS = {
  Welcome: requireAsset("../Sounds/Welcome.wav") as AudioTrackAsset,
  WhoNearYou: requireAsset("../Sounds/WhoNearYou.wav") as AudioTrackAsset,
  WhatWillYouDo: requireAsset("../Sounds/WhatWillYouDo.wav") as AudioTrackAsset,
  DinnerReady: requireAsset("../Sounds/DinnerReady.wav") as AudioTrackAsset,
  LeftHalf: requireAsset("../Sounds/LeftHalf.wav") as AudioTrackAsset,
  StillEmpty: requireAsset("../Sounds/StillEmpty.wav") as AudioTrackAsset,
  WholeTime: requireAsset("../Sounds/WholeTime.wav") as AudioTrackAsset,
  StrokeWhat: requireAsset("../Sounds/StrokeWhat.wav") as AudioTrackAsset,
  StrokeHelp: requireAsset("../Sounds/StrokeHelp.wav") as AudioTrackAsset,
  Bite: requireAsset("../Sounds/Bite.wav") as AudioTrackAsset,
  Enter: requireAsset("../Sounds/Enter.wav") as AudioTrackAsset,
  Leave: requireAsset("../Sounds/Leave.wav") as AudioTrackAsset,
};
export type SoundName = keyof typeof TRACKS;

export class Sound {
  private speaker: AudioComponent;
  private small: AudioComponent;

  constructor(host: SceneObject) {
    this.speaker = host.createComponent("Component.AudioComponent") as AudioComponent;
    this.small = host.createComponent("Component.AudioComponent") as AudioComponent;
    this.small.playbackMode = Audio.PlaybackMode.LowLatency;
  }

  speak(name: SoundName): void {
    this.play(this.speaker, name);
  }

  play(on: AudioComponent, name: SoundName): void {
    if (on.isPlaying()) on.stop(false);
    on.audioTrack = TRACKS[name];
    on.play(1);
    print("SOUND " + name + " " + on.duration.toFixed(1) + "s playing " + on.isPlaying());
  }

  effect(name: SoundName): void {
    this.play(this.small, name);
  }

  quiet(): void {
    if (this.speaker.isPlaying()) this.speaker.stop(true);
  }
}
