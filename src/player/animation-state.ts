import type { Spine } from 'pixi-spine';
import { ANIMATIONS } from '../config';

export enum PlayerState {
  IDLE = 'IDLE',
  RUN = 'RUN',
  ATTACK = 'ATTACK',
}

export class AnimationStateMachine {
  private current: PlayerState = PlayerState.IDLE;
  private spine: Spine;

  constructor(spine: Spine) {
    this.spine = spine;
    this.setupMixTimes();
    // Force initial idle animation
    this.spine.state.setAnimation(0, ANIMATIONS.IDLE, true);
  }

  private setupMixTimes() {
    const sd = this.spine.stateData;
    sd.setMix(ANIMATIONS.RUN, ANIMATIONS.IDLE, 0.1);
    sd.setMix(ANIMATIONS.IDLE, ANIMATIONS.RUN, 0.2);
    sd.setMix(ANIMATIONS.ATTACK_MELEE, ANIMATIONS.IDLE, 0.15);
    sd.setMix(ANIMATIONS.ATTACK_RANGED, ANIMATIONS.IDLE, 0.15);
    sd.setMix(ANIMATIONS.IDLE, ANIMATIONS.ATTACK_MELEE, 0.1);
    sd.setMix(ANIMATIONS.IDLE, ANIMATIONS.ATTACK_RANGED, 0.1);
    sd.setMix(ANIMATIONS.RUN, ANIMATIONS.ATTACK_MELEE, 0.1);
    sd.setMix(ANIMATIONS.RUN, ANIMATIONS.ATTACK_RANGED, 0.1);
  }

  get state(): PlayerState {
    return this.current;
  }

  playIdle() {
    if (this.current === PlayerState.IDLE) return;
    this.current = PlayerState.IDLE;
    this.spine.state.setAnimation(0, ANIMATIONS.IDLE, true);
  }

  playRun() {
    if (this.current === PlayerState.RUN) return;
    this.current = PlayerState.RUN;
    this.spine.state.setAnimation(0, ANIMATIONS.RUN, true);
  }

  playAttack(type: 'melee' | 'ranged' = 'melee') {
    this.current = PlayerState.ATTACK;
    const anim = type === 'melee' ? ANIMATIONS.ATTACK_MELEE : ANIMATIONS.ATTACK_RANGED;
    const entry = this.spine.state.setAnimation(0, anim, false);
    this.spine.state.addAnimation(0, ANIMATIONS.IDLE, true, 0);

    entry.listener = {
      complete: () => {
        this.current = PlayerState.IDLE;
      },
    };
  }

  updateSpine(newSpine: Spine) {
    this.spine = newSpine;
    this.setupMixTimes();
    this.current = PlayerState.IDLE;
    this.spine.state.setAnimation(0, ANIMATIONS.IDLE, true);
  }
}
