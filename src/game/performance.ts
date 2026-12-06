export function slowFrameDuration(previousSeconds: number, fps: number, elapsedSeconds: number, active: boolean) {
  return active && fps < 40 ? previousSeconds + elapsedSeconds : 0;
}
export function shouldOfferLowGraphics(slowSeconds: number, alreadyPrompted: boolean, lowGraphics: boolean) {
  return slowSeconds >= 5 && !alreadyPrompted && !lowGraphics;
}

// Preserve the same camera response across refresh rates.
export function smoothingFactor(responseAt60Hz: number, elapsedSeconds: number) {
  return 1 - Math.pow(1 - responseAt60Hz, Math.max(0, elapsedSeconds) * 60);
}

export function cameraDirection(moving: boolean, facing: number, heldDirection: number) {
  return moving ? facing : heldDirection;
}
