/** Every sound of the experience, by name. One voice speaks at a time; small sounds may overlap it. */
const TRACKS = {
  Welcome: requireAsset("../Sounds/Welcome.wav") as AudioTrackAsset,
  Opening: requireAsset("../Sounds/Opening.wav") as AudioTrackAsset,
  WhoNearYou: requireAsset("../Sounds/WhoNearYou.wav") as AudioTrackAsset,
  WhatWillYouDo: requireAsset("../Sounds/WhatWillYouDo.wav") as AudioTrackAsset,
  DinnerReady: requireAsset("../Sounds/DinnerReady.wav") as AudioTrackAsset,
  PinchFood: requireAsset("../Sounds/PinchFood.wav") as AudioTrackAsset,
  LeftHalf: requireAsset("../Sounds/LeftHalf.wav") as AudioTrackAsset,
  StillEmpty: requireAsset("../Sounds/StillEmpty.wav") as AudioTrackAsset,
  WholeTime: requireAsset("../Sounds/WholeTime.wav") as AudioTrackAsset,
  StrokeWhat: requireAsset("../Sounds/StrokeWhat.wav") as AudioTrackAsset,
  StrokeHelp: requireAsset("../Sounds/StrokeHelp.wav") as AudioTrackAsset,
  WhosLaughing: requireAsset("../Sounds/WhosLaughing.wav") as AudioTrackAsset,
  DontYouKnow: requireAsset("../Sounds/DontYouKnow.wav") as AudioTrackAsset,
  BesideFace: requireAsset("../Sounds/BesideFace.wav") as AudioTrackAsset,
  ThereSheIs: requireAsset("../Sounds/ThereSheIs.wav") as AudioTrackAsset,
  MacularWhat: requireAsset("../Sounds/MacularWhat.wav") as AudioTrackAsset,
  MacularHelp: requireAsset("../Sounds/MacularHelp.wav") as AudioTrackAsset,
  TeaPlease: requireAsset("../Sounds/TeaPlease.wav") as AudioTrackAsset,
  TakeCup: requireAsset("../Sounds/TakeCup.wav") as AudioTrackAsset,
  OnlyTea: requireAsset("../Sounds/OnlyTea.wav") as AudioTrackAsset,
  TwoHandles: requireAsset("../Sounds/TwoHandles.wav") as AudioTrackAsset,
  Lovely: requireAsset("../Sounds/Lovely.wav") as AudioTrackAsset,
  ParkinsonWhat: requireAsset("../Sounds/ParkinsonWhat.wav") as AudioTrackAsset,
  ParkinsonHelp: requireAsset("../Sounds/ParkinsonHelp.wav") as AudioTrackAsset,
  LilyStory: requireAsset("../Sounds/LilyStory.wav") as AudioTrackAsset,
  LilyAsk: requireAsset("../Sounds/LilyAsk.wav") as AudioTrackAsset,
  TurnDown: requireAsset("../Sounds/TurnDown.wav") as AudioTrackAsset,
  HearingWhat: requireAsset("../Sounds/HearingWhat.wav") as AudioTrackAsset,
  HearingHelp: requireAsset("../Sounds/HearingHelp.wav") as AudioTrackAsset,
  MayaLost: requireAsset("../Sounds/MayaLost.wav") as AudioTrackAsset,
  BenLost: requireAsset("../Sounds/BenLost.wav") as AudioTrackAsset,
  AnnaLost: requireAsset("../Sounds/AnnaLost.wav") as AudioTrackAsset,
  NoWords: requireAsset("../Sounds/NoWords.wav") as AudioTrackAsset,
  TeaMum: requireAsset("../Sounds/TeaMum.wav") as AudioTrackAsset,
  TeaGood: requireAsset("../Sounds/TeaGood.wav") as AudioTrackAsset,
  AphasiaWhat: requireAsset("../Sounds/AphasiaWhat.wav") as AudioTrackAsset,
  AphasiaHelp: requireAsset("../Sounds/AphasiaHelp.wav") as AudioTrackAsset,
  LunchReady: requireAsset("../Sounds/LunchReady.wav") as AudioTrackAsset,
  WhyStop: requireAsset("../Sounds/WhyStop.wav") as AudioTrackAsset,
  TouchDark: requireAsset("../Sounds/TouchDark.wav") as AudioTrackAsset,
  OnlyRug: requireAsset("../Sounds/OnlyRug.wav") as AudioTrackAsset,
  DementiaWhat: requireAsset("../Sounds/DementiaWhat.wav") as AudioTrackAsset,
  DementiaHelp: requireAsset("../Sounds/DementiaHelp.wav") as AudioTrackAsset,
  SeeMyBall: requireAsset("../Sounds/SeeMyBall.wav") as AudioTrackAsset,
  RightThere: requireAsset("../Sounds/RightThere.wav") as AudioTrackAsset,
  NothingMissing: requireAsset("../Sounds/NothingMissing.wav") as AudioTrackAsset,
  ThereItIs: requireAsset("../Sounds/ThereItIs.wav") as AudioTrackAsset,
  OverHere: requireAsset("../Sounds/OverHere.wav") as AudioTrackAsset,
  OtherSide: requireAsset("../Sounds/OtherSide.wav") as AudioTrackAsset,
  DidntYouSee: requireAsset("../Sounds/DidntYouSee.wav") as AudioTrackAsset,
  LookAhead: requireAsset("../Sounds/LookAhead.wav") as AudioTrackAsset,
  HereWholeTime: requireAsset("../Sounds/HereWholeTime.wav") as AudioTrackAsset,
  GlaucomaWhat: requireAsset("../Sounds/GlaucomaWhat.wav") as AudioTrackAsset,
  GlaucomaHelp: requireAsset("../Sounds/GlaucomaHelp.wav") as AudioTrackAsset,
  LilyStoryLost: requireAsset("../Sounds/LilyStoryLost.wav") as AudioTrackAsset,
  LilyAskLost: requireAsset("../Sounds/LilyAskLost.wav") as AudioTrackAsset,
  TvMatch: requireAsset("../Sounds/TvMatch.wav") as AudioTrackAsset,
  Bite: requireAsset("../Sounds/Bite.wav") as AudioTrackAsset,
  Enter: requireAsset("../Sounds/Enter.wav") as AudioTrackAsset,
  Leave: requireAsset("../Sounds/Leave.wav") as AudioTrackAsset,
  Lights: requireAsset("../Sounds/Lights.wav") as AudioTrackAsset,
  Spill: requireAsset("../Sounds/Spill.wav") as AudioTrackAsset,
  Cup: requireAsset("../Sounds/Cup.wav") as AudioTrackAsset,
  Click: requireAsset("../Sounds/Click.wav") as AudioTrackAsset,
  Step: requireAsset("../Sounds/Step.wav") as AudioTrackAsset,
  Rug: requireAsset("../Sounds/Rug.wav") as AudioTrackAsset,
};
export type SoundName = keyof typeof TRACKS;

export class Sound {
  private speaker: AudioComponent;
  private small: AudioComponent;
  private second: AudioComponent;
  private room: AudioComponent;
  private near: AudioComponent;
  private far: AudioComponent;

  /** camera: the wearer's ears. A voice comes from where its speaker stands. */
  constructor(private host: SceneObject, camera: SceneObject) {
    if (!camera.getComponent("Component.AudioListenerComponent")) camera.createComponent("Component.AudioListenerComponent");
    this.near = this.voiceAt("Voice");
    this.far = this.voiceAt("SecondVoice");
    this.speaker = host.createComponent("Component.AudioComponent") as AudioComponent;
    this.small = host.createComponent("Component.AudioComponent") as AudioComponent;
    this.second = this.far;
    this.room = host.createComponent("Component.AudioComponent") as AudioComponent;
    this.small.playbackMode = Audio.PlaybackMode.LowLatency;
  }

  /** from: where the speaker stands, from the wearer's seat. The narrator has no place. */
  speak(name: SoundName, from?: vec3): void {
    this.quiet();
    if (from) this.near.getSceneObject().getTransform().setLocalPosition(from);
    this.play(from ? this.near : this.speaker, name);
  }

  private voiceAt(name: string): AudioComponent {
    const object = global.scene.createSceneObject(name);
    object.setParent(this.host);
    const audio = object.createComponent("Component.AudioComponent") as AudioComponent;
    audio.spatialAudio.enabled = true;
    audio.spatialAudio.positionEffect.enabled = true;
    // Only the direction is real. How far away somebody stands must not make their words hard to hear.
    audio.spatialAudio.distanceEffect.enabled = false;
    return audio;
  }

  /** A second voice, over the first. */
  over(name: SoundName, from: vec3): void {
    this.far.getSceneObject().getTransform().setLocalPosition(from);
    this.play(this.second, name);
  }

  /** The sound of the room itself. It goes on until its volume is taken to 0. */
  background(name: SoundName, volume: number): void {
    this.room.audioTrack = TRACKS[name];
    this.room.volume = volume;
    this.room.play(-1);
    print("SOUND " + name + " goes on at " + volume);
  }

  backgroundVolume(volume: number): void {
    this.room.volume = volume;
    if (volume === 0 && this.room.isPlaying()) this.room.stop(false);
  }

  private play(on: AudioComponent, name: SoundName): void {
    if (on.isPlaying()) on.stop(false);
    on.audioTrack = TRACKS[name];
    on.play(1);
    print("SOUND " + name + " " + on.duration.toFixed(1) + "s playing " + on.isPlaying());
  }

  effect(name: SoundName): void {
    this.play(this.small, name);
  }

  quiet(): void {
    for (const one of [this.speaker, this.near, this.second]) if (one.isPlaying()) one.stop(true);
  }
}
