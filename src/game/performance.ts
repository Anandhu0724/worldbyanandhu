export function slowFrameDuration(previousSeconds: number, fps: number, elapsedSeconds: number, active: boolean) {
  return active && fps < 40 ? previousSeconds + elapsedSeconds : 0;
}
export function shouldOfferLowGraphics(slowSeconds: number, alreadyPrompted: boolean, lowGraphics: boolean) {
  return slowSeconds >= 5 && !alreadyPrompted && !lowGraphics;
}
